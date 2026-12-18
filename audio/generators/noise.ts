export interface SoundGeneratorNode {
  output: AudioNode;
  stop: () => void;
}

export type NoiseColor = 'white' | 'pink' | 'brown';

// Cache pre-generated 4-second stereo buffers per AudioContext for glitch-free seamless looping
const noiseBufferCache = new WeakMap<AudioContext, Partial<Record<NoiseColor, AudioBuffer>>>();

export function getOrCreateNoiseBuffer(ctx: AudioContext, color: NoiseColor): AudioBuffer {
  let cache = noiseBufferCache.get(ctx);
  if (!cache) {
    cache = {};
    noiseBufferCache.set(ctx, cache);
  }
  const existing = cache[color];
  if (existing) return existing;

  const durationSec = 4;
  const length = ctx.sampleRate * durationSec;
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);

    if (color === 'white') {
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.4;
      }
    } else if (color === 'pink') {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
        b6 = white * 0.115926;
      }
    } else {
      // Brown noise with seamless crossfade tail to prevent loop click
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 1.8;
      }
    }

    // Apply 20ms crossfade at loop seam so loops are 100% click-free
    const fadeSamples = Math.min(Math.floor(ctx.sampleRate * 0.02), Math.floor(length / 4));
    for (let i = 0; i < fadeSamples; i++) {
      const t = i / fadeSamples;
      const tailIdx = length - fadeSamples + i;
      const blended = data[i] * t + data[tailIdx] * (1 - t);
      data[i] = blended;
      data[tailIdx] = blended;
    }
  }

  cache[color] = buffer;
  return buffer;
}

export function createNoiseGenerator(ctx: AudioContext, color: NoiseColor): SoundGeneratorNode {
  const source = ctx.createBufferSource();
  source.buffer = getOrCreateNoiseBuffer(ctx, color);
  source.loop = true;

  const gain = ctx.createGain();
  gain.gain.value = color === 'white' ? 0.5 : 0.85;
  source.connect(gain);
  source.start();

  return {
    output: gain,
    stop: () => {
      try {
        source.stop();
        source.disconnect();
      } catch {
        // Ignore already stopped
      }
    },
  };
}
