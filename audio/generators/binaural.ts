import type { SoundGeneratorNode } from './noise';

export function createFocusToneGenerator(
  ctx: AudioContext,
  variant: 'binaural-alpha' | 'binaural-beta' | 'binaural-theta' | 'isochronic-alpha'
): SoundGeneratorNode {
  const out = ctx.createGain();
  out.gain.value = 0.25;

  if (variant === 'isochronic-alpha') {
    const carrier = ctx.createOscillator();
    carrier.type = 'sine';
    carrier.frequency.value = 220;

    const pulseGain = ctx.createGain();
    pulseGain.gain.value = 0.5;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 10; // 10 Hz Alpha pulse
    const lfoAmp = ctx.createGain();
    lfoAmp.gain.value = 0.45;

    lfo.connect(lfoAmp);
    lfoAmp.connect(pulseGain.gain);

    carrier.connect(pulseGain);
    pulseGain.connect(out);
    carrier.start();
    lfo.start();

    return {
      output: out,
      stop: () => {
        try {
          carrier.stop();
          lfo.stop();
        } catch {
          // Ignore
        }
      },
    };
  }

  const beatHz =
    variant === 'binaural-beta' ? 18 : variant === 'binaural-theta' ? 6 : 10;
  const baseHz = 200;

  const leftOsc = ctx.createOscillator();
  const rightOsc = ctx.createOscillator();
  leftOsc.type = 'sine';
  rightOsc.type = 'sine';
  leftOsc.frequency.value = baseHz;
  rightOsc.frequency.value = baseHz + beatHz;

  const merger = ctx.createChannelMerger(2);
  leftOsc.connect(merger, 0, 0);
  rightOsc.connect(merger, 0, 1);
  merger.connect(out);

  leftOsc.start();
  rightOsc.start();

  return {
    output: out,
    stop: () => {
      try {
        leftOsc.stop();
        rightOsc.stop();
      } catch {
        // Ignore
      }
    },
  };
}
