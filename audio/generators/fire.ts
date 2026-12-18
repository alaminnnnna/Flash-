import { getOrCreateNoiseBuffer, type SoundGeneratorNode } from './noise';

export function createFireplaceGenerator(ctx: AudioContext): SoundGeneratorNode {
  const out = ctx.createGain();

  // Warm hearth rumble
  const brown = ctx.createBufferSource();
  brown.buffer = getOrCreateNoiseBuffer(ctx, 'brown');
  brown.loop = true;
  const rumbleLp = ctx.createBiquadFilter();
  rumbleLp.type = 'lowpass';
  rumbleLp.frequency.value = 260;
  const rumbleGain = ctx.createGain();
  rumbleGain.gain.value = 0.75;
  brown.connect(rumbleLp);
  rumbleLp.connect(rumbleGain);
  rumbleGain.connect(out);
  brown.start();

  // Crackle impulse loop buffer
  const length = ctx.sampleRate * 4;
  const crackleBuffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = crackleBuffer.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      if (Math.random() < 0.0014) {
        const amp = (Math.random() * 0.6 + 0.2) * (Math.random() < 0.5 ? 1 : -1);
        const decayLen = Math.min(80, length - i);
        for (let k = 0; k < decayLen; k++) {
          data[i + k] += amp * Math.exp(-k / 14);
        }
      }
    }
  }

  const crackleSrc = ctx.createBufferSource();
  crackleSrc.buffer = crackleBuffer;
  crackleSrc.loop = true;

  const crackleHp = ctx.createBiquadFilter();
  crackleHp.type = 'bandpass';
  crackleHp.frequency.value = 2400;
  crackleHp.Q.value = 0.8;

  const crackleGain = ctx.createGain();
  crackleGain.gain.value = 0.7;

  crackleSrc.connect(crackleHp);
  crackleHp.connect(crackleGain);
  crackleGain.connect(out);
  crackleSrc.start();

  return {
    output: out,
    stop: () => {
      try {
        brown.stop();
        crackleSrc.stop();
      } catch {
        // Ignore
      }
    },
  };
}
