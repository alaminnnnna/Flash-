import type { SoundGeneratorNode } from './noise';

export type PadMood = 'calm' | 'dreamy' | 'dark' | 'bright';

const CHORD_PROGRESSIONS: Record<PadMood, number[][]> = {
  calm: [
    [130.81, 196.0, 246.94, 293.66], // Cmaj9
    [110.0, 164.81, 220.0, 261.63],  // Am7
    [87.31, 174.61, 220.0, 261.63],  // Fmaj7
    [98.0, 196.0, 246.94, 293.66],   // G6
  ],
  dreamy: [
    [146.83, 220.0, 261.63, 329.63], // Dm9
    [116.54, 174.61, 261.63, 349.23], // Bbmaj7
    [130.81, 196.0, 293.66, 392.0],  // Csus2
  ],
  dark: [
    [98.0, 146.83, 174.61, 233.08],  // Gm7
    [87.31, 130.81, 174.61, 207.65], // Fm7
    [77.78, 155.56, 196.0, 233.08],  // Ebmaj7
  ],
  bright: [
    [164.81, 246.94, 311.13, 392.0], // Emaj9-ish airy
    [146.83, 220.0, 277.18, 329.63], // Dmaj7
    [130.81, 196.0, 246.94, 329.63], // Cmaj7
  ],
};

function createReverbImpulse(ctx: AudioContext, seconds = 3.0): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2.4);
    }
  }
  return impulse;
}

export function createAmbientPadGenerator(ctx: AudioContext, mood: PadMood): SoundGeneratorNode {
  const out = ctx.createGain();
  out.gain.value = 0.35;

  const convolver = ctx.createConvolver();
  convolver.buffer = createReverbImpulse(ctx, 2.8);

  const wetGain = ctx.createGain();
  wetGain.gain.value = 0.55;
  convolver.connect(wetGain);
  wetGain.connect(out);

  const dryGain = ctx.createGain();
  dryGain.gain.value = 0.45;
  dryGain.connect(out);

  const chords = CHORD_PROGRESSIONS[mood];
  let chordIdx = 0;
  let stopped = false;

  const playChord = () => {
    if (stopped) return;
    const now = ctx.currentTime;
    const chord = chords[chordIdx % chords.length];
    chordIdx += 1;

    // Pick 3-4 notes with subtle detune and long attack/release
    chord.forEach((freq, i) => {
      if (i > 0 && Math.random() < 0.15) return;
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq * (1 + (Math.random() - 0.5) * 0.004);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = mood === 'dark' ? 750 : mood === 'bright' ? 1800 : 1200;

      const voiceGain = ctx.createGain();
      voiceGain.gain.setValueAtTime(0.0001, now);
      voiceGain.gain.linearRampToValueAtTime(0.14 / chord.length, now + 2.4);
      voiceGain.gain.linearRampToValueAtTime(0.0001, now + 7.4);

      osc.connect(lp);
      lp.connect(voiceGain);
      voiceGain.connect(dryGain);
      voiceGain.connect(convolver);

      osc.start(now);
      osc.stop(now + 7.6);
    });
  };

  playChord();
  const interval = setInterval(playChord, 5400);

  return {
    output: out,
    stop: () => {
      stopped = true;
      clearInterval(interval);
    },
  };
}
