import { getOrCreateNoiseBuffer, type SoundGeneratorNode } from './noise';

export function createOceanGenerator(ctx: AudioContext): SoundGeneratorNode {
  const source = ctx.createBufferSource();
  source.buffer = getOrCreateNoiseBuffer(ctx, 'pink');
  source.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 650;
  filter.Q.value = 0.7;

  const waveGain = ctx.createGain();
  waveGain.gain.value = 0.55;

  // Slow wave swell LFO (~9s wave cycle)
  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.value = 0.11;

  const gainMod = ctx.createGain();
  gainMod.gain.value = 0.38;
  lfo.connect(gainMod);
  gainMod.connect(waveGain.gain);

  const filterMod = ctx.createGain();
  filterMod.gain.value = 420;
  lfo.connect(filterMod);
  filterMod.connect(filter.frequency);

  source.connect(filter);
  filter.connect(waveGain);
  source.start();
  lfo.start();

  return {
    output: waveGain,
    stop: () => {
      try {
        source.stop();
        lfo.stop();
      } catch {
        // Ignore
      }
    },
  };
}
