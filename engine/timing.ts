import { splitGraphemes } from '../utils/graphemes';
import type { Token } from './tokenizer';

export interface PauseMultipliers {
  comma: number;
  sentence: number;
  paragraph: number;
  longWord8: number;
  longWord12: number;
  number: number;
}

export const DEFAULT_MULTIPLIERS: PauseMultipliers = {
  comma: 1.5,
  sentence: 2.2,
  paragraph: 3.0,
  longWord8: 1.2,
  longWord12: 1.4,
  number: 1.3,
};

export interface TimingOptions {
  targetWpm: number;
  smartPause: boolean;
  multipliers?: PauseMultipliers;
  rampUpEnabled: boolean;
  rampUpDurationSec: number;
  elapsedPlaybackMs: number;
  chunkSize?: 1 | 2 | 3;
  speedTrainerEnabled?: boolean;
  speedTrainerCapWpm?: number;
  adaptiveEnabled?: boolean;
  adaptivePenaltySteps?: number; // 0..4
}

const CLAUSE_PUNCT_RE = /[,;:—–]["'”’)\]]*$/;
const SENTENCE_PUNCT_RE = /[.!?।॥]["'”’)\]]*$/;
const NUMBER_RE = /[\d\u09E6-\u09EF]/;
const EDGE_PUNCT_RE = /^[\p{P}\p{S}]+|[\p{P}\p{S}]+$/gu;

export function getTrainerWpm(
  baseWpm: number,
  elapsedPlaybackMs: number,
  enabled: boolean,
  capWpm = 900
): number {
  if (!enabled) return baseWpm;
  const elapsedMinutes = Math.floor(Math.max(0, elapsedPlaybackMs) / 60000);
  const increased = baseWpm + elapsedMinutes * 10;
  return Math.min(Math.max(baseWpm, capWpm), increased);
}

export function getAdaptiveMultiplier(adaptiveEnabled: boolean, penaltySteps = 0): number {
  if (!adaptiveEnabled || penaltySteps <= 0) return 1;
  // Each recent rewind gently lowers effective speed by 8%, floored at 0.72x
  return Math.max(0.72, 1 - penaltySteps * 0.08);
}

export function getEffectiveWpm(
  targetWpm: number,
  rampUpEnabled: boolean,
  rampUpDurationSec: number,
  elapsedPlaybackMs: number,
  options?: {
    speedTrainerEnabled?: boolean;
    speedTrainerCapWpm?: number;
    adaptiveEnabled?: boolean;
    adaptivePenaltySteps?: number;
  }
): number {
  const trainedTarget = getTrainerWpm(
    Math.max(50, targetWpm),
    elapsedPlaybackMs,
    options?.speedTrainerEnabled ?? false,
    options?.speedTrainerCapWpm ?? 900
  );

  const adaptiveFactor = getAdaptiveMultiplier(
    options?.adaptiveEnabled ?? false,
    options?.adaptivePenaltySteps ?? 0
  );

  const adaptedTarget = Math.max(80, trainedTarget * adaptiveFactor);

  if (!rampUpEnabled || rampUpDurationSec <= 0) {
    return adaptedTarget;
  }
  const progress = Math.max(0, Math.min(1, elapsedPlaybackMs / (rampUpDurationSec * 1000)));
  return adaptedTarget * (0.6 + 0.4 * progress);
}

export function getTokenMultiplier(
  token: Token,
  smartPause: boolean,
  multipliers: PauseMultipliers = DEFAULT_MULTIPLIERS
): number {
  if (!smartPause) return 1;

  let structuralMultiplier = 1;
  if (token.isParagraphEnd) {
    structuralMultiplier = multipliers.paragraph;
  } else if (token.isSentenceEnd || SENTENCE_PUNCT_RE.test(token.text)) {
    structuralMultiplier = multipliers.sentence;
  } else if (CLAUSE_PUNCT_RE.test(token.text)) {
    structuralMultiplier = multipliers.comma;
  }

  const core = token.text.replace(EDGE_PUNCT_RE, '');
  const charLen = splitGraphemes(core || token.text).length;

  let lengthMultiplier = 1;
  if (charLen > 12) {
    lengthMultiplier = multipliers.longWord12;
  } else if (charLen > 8) {
    lengthMultiplier = multipliers.longWord8;
  }

  const numberMultiplier = NUMBER_RE.test(token.text) ? multipliers.number : 1;

  return structuralMultiplier * lengthMultiplier * numberMultiplier;
}

export function calculateStepDelayMs(chunkTokens: Token[], options: TimingOptions): number {
  if (chunkTokens.length === 0) return 200;

  const effectiveWpm = getEffectiveWpm(
    options.targetWpm,
    options.rampUpEnabled,
    options.rampUpDurationSec,
    options.elapsedPlaybackMs,
    {
      speedTrainerEnabled: options.speedTrainerEnabled,
      speedTrainerCapWpm: options.speedTrainerCapWpm,
      adaptiveEnabled: options.adaptiveEnabled,
      adaptivePenaltySteps: options.adaptivePenaltySteps,
    }
  );
  const baseDelayMs = 60000 / effectiveWpm;
  const multipliers = options.multipliers ?? DEFAULT_MULTIPLIERS;

  let totalDelay = 0;
  for (const token of chunkTokens) {
    totalDelay += baseDelayMs * getTokenMultiplier(token, options.smartPause, multipliers);
  }
  return totalDelay;
}

export function estimateRemainingSeconds(
  remainingTokensCount: number,
  targetWpm: number
): number {
  if (remainingTokensCount <= 0 || targetWpm <= 0) return 0;
  return Math.ceil((remainingTokensCount / targetWpm) * 60);
}
