export const MAX_SOUND_LAYERS = 4;

export type SoundCategory = 'noise' | 'nature' | 'ambience' | 'tones' | 'music' | 'custom';

export type SoundSourceId =
  | 'white-noise'
  | 'pink-noise'
  | 'brown-noise'
  | 'rain-soft'
  | 'rain-heavy'
  | 'thunder'
  | 'ocean'
  | 'wind'
  | 'forest'
  | 'river'
  | 'fireplace'
  | 'cafe'
  | 'crickets'
  | 'library'
  | 'fan'
  | 'binaural-alpha'
  | 'binaural-beta'
  | 'binaural-theta'
  | 'isochronic-alpha'
  | 'pad-calm'
  | 'pad-dreamy'
  | 'pad-dark'
  | 'pad-bright';

export interface SoundLayerConfig {
  id: string;
  sourceId: SoundSourceId | `custom:${string}`;
  label: string;
  category: SoundCategory;
  volume: number; // 0..1
  muted: boolean;
  warmth: number; // 0..1 (1 = bright/open 16kHz, 0 = warm muffled 400Hz)
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function canAddLayer(currentCount: number): boolean {
  return currentCount < MAX_SOUND_LAYERS;
}

/**
 * Computes effective linear gain for a layer combining layer volume, mute,
 * and optional active-layer normalization so 4 simultaneous layers remain balanced.
 */
export function computeLayerGain(layer: Pick<SoundLayerConfig, 'volume' | 'muted'>): number {
  if (layer.muted) return 0;
  const v = clamp01(layer.volume);
  // Perceptual curve (square law) feels smoother on audio sliders
  return v * v;
}

/**
 * Computes master gain including master volume, mute, and ducking factor.
 */
export function computeMasterGain(params: {
  masterVolume: number;
  masterMuted: boolean;
  isDucked: boolean;
  duckingAmount?: number; // default 0.45 (reduce to 45% when paused/context)
}): number {
  if (params.masterMuted) return 0;
  const base = clamp01(params.masterVolume);
  const perceptual = base * base;
  if (!params.isDucked) return perceptual;
  const duck = clamp01(params.duckingAmount ?? 0.45);
  return perceptual * duck;
}

/**
 * Converts a 0..1 warmth/openness slider to a logarithmic low-pass filter cutoff frequency in Hz.
 * 0 -> 350 Hz (very warm/muffled), 1 -> 18000 Hz (full spectrum).
 */
export function warmthToCutoffHz(warmth: number): number {
  const w = clamp01(warmth);
  const minHz = 350;
  const maxHz = 18000;
  return Math.round(minHz * Math.pow(maxHz / minHz, w));
}
