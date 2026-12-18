import { getOrCreateNoiseBuffer, type SoundGeneratorNode } from './noise';

export function createNatureChirpGenerator(
  ctx: AudioContext,
  variant: 'crickets' | 'forest'
): SoundGeneratorNode {
  const out = ctx.createGain();
  const stoppers: (() => void)[] = [];

  if (variant === 'crickets') {
    const carrier = ctx.createOscillator();
    carrier.type = 'sine';
    carrier.frequency.value = 4150;

    const amp = ctx.createGain();
    amp.gain.value = 0;

    carrier.connect(amp);
    amp.connect(out);
    carrier.start();
    stoppers.push(() => carrier.stop());

    const scheduleChirp = () => {
      const now = ctx.currentTime;
      const pulses = 3 + Math.floor(Math.random() * 2);
      for (let i = 0; i < pulses; i++) {
        const start = now + i * 0.055;
        amp.gain.setValueAtTime(0, start);
        amp.gain.linearRampToValueAtTime(0.08, start + 0.015);
        amp.gain.linearRampToValueAtTime(0, start + 0.04);
      }
    };

    scheduleChirp();
    const timer = setInterval(scheduleChirp, 1400);
    stoppers.push(() => clearInterval(timer));
  } else {
    // Soft breeze + gentle woodland bird chirps
    const pink = ctx.createBufferSource();
    pink.buffer = getOrCreateNoiseBuffer(ctx, 'pink');
    pink.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 600;
    bp.Q.value = 0.9;
    const breezeGain = ctx.createGain();
    breezeGain.gain.value = 0.35;
    pink.connect(bp);
    bp.connect(breezeGain);
    breezeGain.connect(out);
    pink.start();
    stoppers.push(() => pink.stop());

    const notes = [1760, 1975, 2349, 2637];
    const triggerBird = () => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const baseFreq = notes[Math.floor(Math.random() * notes.length)];
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.96, now + 0.16);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.24);
    };

    const timer = setInterval(() => {
      if (Math.random() < 0.75) triggerBird();
    }, 2800);
    stoppers.push(() => clearInterval(timer));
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
