import { getOrCreateNoiseBuffer, type SoundGeneratorNode } from './noise';

export function createAmbienceGenerator(
  ctx: AudioContext,
  variant: 'cafe' | 'library' | 'fan'
): SoundGeneratorNode {
  const out = ctx.createGain();
  const stoppers: (() => void)[] = [];

  if (variant === 'cafe') {
    const pink = ctx.createBufferSource();
    pink.buffer = getOrCreateNoiseBuffer(ctx, 'pink');
    pink.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 620;
    bp.Q.value = 0.75;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.25;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.25;

    const murmurGain = ctx.createGain();
    murmurGain.gain.value = 0.75;
    lfo.connect(lfoGain);
    lfoGain.connect(murmurGain.gain);

    pink.connect(bp);
    bp.connect(murmurGain);
    murmurGain.connect(out);
    pink.start();
    lfo.start();
    stoppers.push(() => {
      pink.stop();
      lfo.stop();
    });
  } else if (variant === 'library') {
    const brown = ctx.createBufferSource();
    brown.buffer = getOrCreateNoiseBuffer(ctx, 'brown');
    brown.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 380;

    const roomGain = ctx.createGain();
    roomGain.gain.value = 0.55;

    brown.connect(lp);
    lp.connect(roomGain);
    roomGain.connect(out);
    brown.start();
    stoppers.push(() => brown.stop());
  } else {
    // Fan / AC hum
    const brown = ctx.createBufferSource();
    brown.buffer = getOrCreateNoiseBuffer(ctx, 'brown');
    brown.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 480;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = 60;
    const oscGain = ctx.createGain();
    oscGain.gain.value = 0.06;

    const airGain = ctx.createGain();
    airGain.gain.value = 0.7;

    brown.connect(lp);
    lp.connect(airGain);
    airGain.connect(out);
    osc.connect(oscGain);
    oscGain.connect(out);

    brown.start();
    osc.start();
    stoppers.push(() => {
      brown.stop();
      osc.stop();
    });
  }

  return {
    output: out,
    stop: () => {
      stoppers.forEach((fn) => {
        try {
          fn();
        } catch {
          // Ignore
        }
      });
    },
  };
}
