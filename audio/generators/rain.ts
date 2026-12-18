import { getOrCreateNoiseBuffer, type SoundGeneratorNode } from './noise';

export function createRainGenerator(
  ctx: AudioContext,
  variant: 'soft' | 'heavy' | 'thunder' | 'wind' | 'river'
): SoundGeneratorNode {
  const out = ctx.createGain();
  const stoppers: (() => void)[] = [];

  if (variant === 'soft' || variant === 'heavy') {
    const pink = ctx.createBufferSource();
    pink.buffer = getOrCreateNoiseBuffer(ctx, 'pink');
    pink.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = variant === 'soft' ? 1400 : 1900;
    bp.Q.value = variant === 'soft' ? 0.45 : 0.35;

    const highShelf = ctx.createBiquadFilter();
    highShelf.type = 'lowpass';
    highShelf.frequency.value = variant === 'soft' ? 4800 : 7200;

    const rainGain = ctx.createGain();
    rainGain.gain.value = variant === 'soft' ? 0.9 : 1.15;

    pink.connect(bp);
    bp.connect(highShelf);
    highShelf.connect(rainGain);
    rainGain.connect(out);
    pink.start();
    stoppers.push(() => pink.stop());

    if (variant === 'heavy') {
      const brown = ctx.createBufferSource();
      brown.buffer = getOrCreateNoiseBuffer(ctx, 'brown');
      brown.loop = true;
      const bodyGain = ctx.createGain();
      bodyGain.gain.value = 0.45;
      brown.connect(bodyGain);
      bodyGain.connect(out);
      brown.start();
      stoppers.push(() => brown.stop());
    }
  } else if (variant === 'thunder') {
    const brown = ctx.createBufferSource();
    brown.buffer = getOrCreateNoiseBuffer(ctx, 'brown');
    brown.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 140;

    const rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0.12;

    brown.connect(lp);
    lp.connect(rumbleGain);
    rumbleGain.connect(out);
    brown.start();
    stoppers.push(() => brown.stop());

    const triggerThunder = () => {
      const now = ctx.currentTime;
      const peak = 0.55 + Math.random() * 0.45;
      const duration = 3.5 + Math.random() * 3.5;
      rumbleGain.gain.cancelScheduledValues(now);
      rumbleGain.gain.setValueAtTime(rumbleGain.gain.value, now);
      rumbleGain.gain.linearRampToValueAtTime(peak, now + 0.6);
      rumbleGain.gain.exponentialRampToValueAtTime(0.08, now + duration);
    };

    triggerThunder();
    const interval = setInterval(triggerThunder, 8500);
    stoppers.push(() => clearInterval(interval));
  } else if (variant === 'wind') {
    const pink = ctx.createBufferSource();
    pink.buffer = getOrCreateNoiseBuffer(ctx, 'pink');
    pink.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 460;
    bp.Q.value = 1.8;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.12;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 220;
    lfo.connect(lfoDepth);
    lfoDepth.connect(bp.frequency);

    const windGain = ctx.createGain();
    windGain.gain.value = 0.9;

    pink.connect(bp);
    bp.connect(windGain);
    windGain.connect(out);
    pink.start();
    lfo.start();
    stoppers.push(() => {
      pink.stop();
      lfo.stop();
    });
  } else {
    // River stream
    const pink = ctx.createBufferSource();
    pink.buffer = getOrCreateNoiseBuffer(ctx, 'pink');
    pink.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 920;
    bp.Q.value = 0.65;

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.35;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 180;
    lfo.connect(lfoGain);
    lfoGain.connect(bp.frequency);

    pink.connect(bp);
    bp.connect(out);
    pink.start();
    lfo.start();
    stoppers.push(() => {
      pink.stop();
      lfo.stop();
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
