'use client';

import { createAmbienceGenerator } from './generators/cafe';
import { createNatureChirpGenerator } from './generators/crickets';
import { createFireplaceGenerator } from './generators/fire';
import { createFocusToneGenerator } from './generators/binaural';
import { createNoiseGenerator, type SoundGeneratorNode } from './generators/noise';
import { createOceanGenerator } from './generators/ocean';
import { createAmbientPadGenerator } from './generators/pad';
import { createRainGenerator } from './generators/rain';
import {
  computeLayerGain,
  computeMasterGain,
  type SoundLayerConfig,
  warmthToCutoffHz,
} from './mixer';
import { getAudioTrack } from '@/utils/indexedDb';

interface ActiveLayerRuntime {
  config: SoundLayerConfig;
  generator: SoundGeneratorNode;
  filter: BiquadFilterNode;
  gain: GainNode;
}

class FocusAudioEngine {
  private ctx: AudioContext | null = null;
  private muffleFilter: BiquadFilterNode | null = null;
  private limiter: DynamicsCompressorNode | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;

  private activeLayers = new Map<string, ActiveLayerRuntime>();
  private isPlaying = false;
  private isDucked = false;
  private masterVolume = 0.7;
  private masterMuted = false;
  private globalMuffle = 1; // 1 = open, 0 = muffled
  private freqBins: Uint8Array<ArrayBuffer> | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();

      this.muffleFilter = this.ctx.createBiquadFilter();
      this.muffleFilter.type = 'lowpass';
      this.muffleFilter.frequency.value = warmthToCutoffHz(this.globalMuffle);

      // Soft limiter so mixing 4 layers + reverb never clips
      this.limiter = this.ctx.createDynamicsCompressor();
      this.limiter.threshold.value = -6;
      this.limiter.knee.value = 12;
      this.limiter.ratio.value = 8;
      this.limiter.attack.value = 0.005;
      this.limiter.release.value = 0.15;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.freqBins = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

      this.muffleFilter.connect(this.limiter);
      this.limiter.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  private createGeneratorForSource(
    ctx: AudioContext,
    sourceId: SoundLayerConfig['sourceId']
  ): SoundGeneratorNode {
    if (sourceId.startsWith('custom:')) {
      const trackId = sourceId.slice('custom:'.length);
      return this.createCustomTrackGenerator(ctx, trackId);
    }

    switch (sourceId) {
      case 'white-noise':
        return createNoiseGenerator(ctx, 'white');
      case 'pink-noise':
        return createNoiseGenerator(ctx, 'pink');
      case 'brown-noise':
        return createNoiseGenerator(ctx, 'brown');
      case 'rain-soft':
        return createRainGenerator(ctx, 'soft');
      case 'rain-heavy':
        return createRainGenerator(ctx, 'heavy');
      case 'thunder':
        return createRainGenerator(ctx, 'thunder');
      case 'wind':
        return createRainGenerator(ctx, 'wind');
      case 'river':
        return createRainGenerator(ctx, 'river');
      case 'ocean':
        return createOceanGenerator(ctx);
      case 'fireplace':
        return createFireplaceGenerator(ctx);
      case 'cafe':
        return createAmbienceGenerator(ctx, 'cafe');
      case 'library':
        return createAmbienceGenerator(ctx, 'library');
      case 'fan':
        return createAmbienceGenerator(ctx, 'fan');
      case 'crickets':
        return createNatureChirpGenerator(ctx, 'crickets');
      case 'forest':
        return createNatureChirpGenerator(ctx, 'forest');
      case 'binaural-alpha':
      case 'binaural-beta':
      case 'binaural-theta':
      case 'isochronic-alpha':
        return createFocusToneGenerator(ctx, sourceId);
      case 'pad-calm':
        return createAmbientPadGenerator(ctx, 'calm');
      case 'pad-dreamy':
        return createAmbientPadGenerator(ctx, 'dreamy');
      case 'pad-dark':
        return createAmbientPadGenerator(ctx, 'dark');
      case 'pad-bright':
        return createAmbientPadGenerator(ctx, 'bright');
      default:
        return createNoiseGenerator(ctx, 'brown');
    }
  }

  private createCustomTrackGenerator(ctx: AudioContext, trackId: string): SoundGeneratorNode {
    const out = ctx.createGain();
    let audioEl: HTMLAudioElement | null = null;
    let objectUrl: string | null = null;
    let stopped = false;

    void getAudioTrack(trackId).then((track) => {
      if (stopped || !track) return;
      objectUrl = URL.createObjectURL(track.blob);
      audioEl = new Audio(objectUrl);
      audioEl.loop = true;
      audioEl.crossOrigin = 'anonymous';
      const mediaSrc = ctx.createMediaElementSource(audioEl);
      mediaSrc.connect(out);
      void audioEl.play().catch(() => {});
    });

    return {
      output: out,
      stop: () => {
        stopped = true;
        if (audioEl) {
          audioEl.pause();
          audioEl.src = '';
        }
        if (objectUrl) {
          URL.revokeObjectURL(objectUrl);
        }
      },
    };
  }

  public syncLayers(layers: SoundLayerConfig[], shouldPlay: boolean): void {
    this.isPlaying = shouldPlay;
    if (!shouldPlay && !this.ctx) return;

    const ctx = this.ensureContext();
    if (!ctx || !this.muffleFilter || !this.masterGain) return;

    const desiredIds = new Set(layers.map((l) => l.id));

    // Remove deleted layers
    for (const [id, runtime] of this.activeLayers.entries()) {
      if (!desiredIds.has(id)) {
        runtime.generator.stop();
        runtime.gain.disconnect();
        runtime.filter.disconnect();
        this.activeLayers.delete(id);
      }
    }

    // Add or update active layers
    const now = ctx.currentTime;
    for (const layer of layers) {
      let runtime = this.activeLayers.get(layer.id);
      if (!runtime || runtime.config.sourceId !== layer.sourceId) {
        if (runtime) {
          runtime.generator.stop();
          runtime.gain.disconnect();
          runtime.filter.disconnect();
        }
        const generator = this.createGeneratorForSource(ctx, layer.sourceId);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = warmthToCutoffHz(layer.warmth);

        const gain = ctx.createGain();
        gain.gain.value = computeLayerGain(layer);

        generator.output.connect(filter);
        filter.connect(gain);
        gain.connect(this.muffleFilter);

        runtime = { config: layer, generator, filter, gain };
        this.activeLayers.set(layer.id, runtime);
      } else {
        runtime.config = layer;
        runtime.filter.frequency.setTargetAtTime(warmthToCutoffHz(layer.warmth), now, 0.04);
        runtime.gain.gain.setTargetAtTime(computeLayerGain(layer), now, 0.04);
      }
    }

    this.applyMasterGain(shouldPlay ? 0.6 : 1.5);
  }

  public setMasterSettings(params: {
    masterVolume: number;
    masterMuted: boolean;
    globalMuffle: number;
    isDucked: boolean;
    fadeDurationSec?: number;
  }): void {
    this.masterVolume = params.masterVolume;
    this.masterMuted = params.masterMuted;
    this.globalMuffle = params.globalMuffle;
    this.isDucked = params.isDucked;

    if (!this.ctx || !this.muffleFilter) return;
    this.muffleFilter.frequency.setTargetAtTime(
      warmthToCutoffHz(this.globalMuffle),
      this.ctx.currentTime,
      0.05
    );
    this.applyMasterGain(params.fadeDurationSec ?? 0.2);
  }

  public fadeOutAndStop(durationSec = 1.5): void {
    this.isPlaying = false;
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0, now + durationSec);
  }

  private applyMasterGain(fadeDurationSec: number): void {
    if (!this.ctx || !this.masterGain) return;
    const target = this.isPlaying
      ? computeMasterGain({
          masterVolume: this.masterVolume,
          masterMuted: this.masterMuted,
          isDucked: this.isDucked,
        })
      : 0;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(target, now + Math.max(0.05, fadeDurationSec));
  }

  /**
   * Plays a gentle harmonic meditation chime (session complete / break start).
   */
  public playChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [528, 792];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
      gain.gain.linearRampToValueAtTime(0.12 / (idx + 1), now + idx * 0.14 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 2.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 2.3);
    });
  }

  /**
   * Returns normalized 0..1 audio energy level for the pulsing visualizer orb.
   */
  public getAudioEnergy(): number {
    if (!this.analyser || !this.freqBins || !this.isPlaying || this.masterMuted) return 0;
    this.analyser.getByteFrequencyData(this.freqBins);
    let sum = 0;
    for (let i = 0; i < this.freqBins.length; i++) {
      sum += this.freqBins[i];
    }
    return Math.min(1, sum / (this.freqBins.length * 140));
  }
}

export const focusAudioEngine = new FocusAudioEngine();
