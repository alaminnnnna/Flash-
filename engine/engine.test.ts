import test from 'node:test';
import assert from 'node:assert/strict';
import { splitGraphemes, isBanglaText } from '../utils/graphemes';
import { computeOrp, computeChunkOrp, getLatinOrpOffset, getBanglaOrpOffset } from './orp';
import { tokenizeText } from './tokenizer';
import {
  calculateStepDelayMs,
  getAdaptiveMultiplier,
  getEffectiveWpm,
  getTokenMultiplier,
  getTrainerWpm,
} from './timing';

test('Latin ORP index rules match specification', () => {
  assert.equal(getLatinOrpOffset(1), 0);
  assert.equal(getLatinOrpOffset(2), 1);
  assert.equal(getLatinOrpOffset(5), 1);
  assert.equal(getLatinOrpOffset(6), 2);
  assert.equal(getLatinOrpOffset(9), 2);
  assert.equal(getLatinOrpOffset(10), 3);
  assert.equal(getLatinOrpOffset(13), 3);
  assert.equal(getLatinOrpOffset(14), 4);
  assert.equal(getLatinOrpOffset(20), 4);
});

test('computeOrp strips leading punctuation when computing index but preserves it in left', () => {
  const plain = computeOrp('reading', 'english');
  assert.equal(plain.left, 're');
  assert.equal(plain.orp, 'a');
  assert.equal(plain.right, 'ding');

  const quoted = computeOrp('"reading,', 'english');
  assert.equal(quoted.left, '"re');
  assert.equal(quoted.orp, 'a');
  assert.equal(quoted.right, 'ding,');

  const single = computeOrp('I', 'english');
  assert.equal(single.left, '');
  assert.equal(single.orp, 'I');
  assert.equal(single.right, '');
});

test('Bangla grapheme clusters keep conjuncts and vowel signs intact', () => {
  assert.equal(isBanglaText('বাংলাদেশ'), true);
  assert.equal(isBanglaText('hello'), false);

  const clusters = splitGraphemes('বিজ্ঞান', 'bn');
  assert.equal(clusters.length, 3);
  assert.equal(clusters[0], 'বি');
  assert.equal(clusters[1], 'জ্ঞা');
  assert.equal(clusters[2], 'ন');

  const orp = computeOrp('বিজ্ঞান।', 'bangla');
  assert.equal(orp.left + orp.orp + orp.right, 'বিজ্ঞান।');
  assert.equal(getBanglaOrpOffset(3), 1);
  assert.equal(orp.orp, 'জ্ঞা');
});

test('computeChunkOrp anchors ORP on the central word of the chunk', () => {
  const chunk3 = computeChunkOrp(['the', 'quick', 'fox'], 'english');
  assert.equal(chunk3.orp, 'u');
  assert.equal(chunk3.left, 'the q');
  assert.equal(chunk3.right, 'ick fox');
});

test('tokenizer tracks paragraphs, sentences, chapters, Bangla danda, and splits 20+ char words', () => {
  const doc = tokenizeText(
    'Chapter 1\nFirst sentence here. Second sentence?\n\nবাংলা বাক্য। supercalifragilisticexpialidocious'
  );
  assert.equal(doc.paragraphs.length, 3);
  assert.equal(doc.chapterMarkers.length, 1);
  assert.equal(doc.chapterMarkers[0].label, 'Chapter 1');
  assert.equal(doc.paragraphStarts.length, 3);
  assert.ok(doc.tokens.length > 10);
});

test('tokenizer handles empty and whitespace-only strings', () => {
  const empty = tokenizeText('   \n\t  ');
  assert.equal(empty.totalWords, 0);
  assert.equal(empty.tokens.length, 0);
  assert.equal(empty.paragraphs.length, 0);
});

test('timing multipliers apply punctuation, paragraph, length, number, and custom overrides', () => {
  const normal = {
    index: 0,
    text: 'word',
    paragraphIndex: 0,
    sentenceIndex: 0,
    isParagraphEnd: false,
    isSentenceEnd: false,
  };
  const comma = { ...normal, text: 'word,' };
  const sentence = { ...normal, text: 'word.', isSentenceEnd: true };
  const danda = { ...normal, text: 'শব্দ।', isSentenceEnd: true };
  const paragraph = { ...normal, text: 'end.', isSentenceEnd: true, isParagraphEnd: true };
  const long9 = { ...normal, text: 'wonderful' };
  const long13 = { ...normal, text: 'extraordinary' };
  const num = { ...normal, text: '2026' };

  assert.equal(getTokenMultiplier(normal, true), 1);
  assert.equal(getTokenMultiplier(comma, true), 1.5);
  assert.equal(getTokenMultiplier(sentence, true), 2.2);
  assert.equal(getTokenMultiplier(danda, true), 2.2);
  assert.equal(getTokenMultiplier(paragraph, true), 3);
  assert.equal(getTokenMultiplier(long9, true), 1.2);
  assert.equal(getTokenMultiplier(long13, true), 1.4);
  assert.equal(getTokenMultiplier(num, true), 1.3);
  assert.equal(getTokenMultiplier(paragraph, false), 1);

  assert.equal(
    getTokenMultiplier(comma, true, {
      comma: 1.8,
      sentence: 2.2,
      paragraph: 3,
      longWord8: 1.2,
      longWord12: 1.4,
      number: 1.3,
    }),
    1.8
  );
});

test('ramp-up, speed trainer, and adaptive pacing compute accurate effective WPM', () => {
  assert.equal(getEffectiveWpm(500, true, 30, 0), 300);
  assert.equal(getEffectiveWpm(500, true, 30, 15000), 400);
  assert.equal(getEffectiveWpm(500, true, 30, 30000), 500);

  assert.equal(getTrainerWpm(300, 0, true, 400), 300);
  assert.equal(getTrainerWpm(300, 120000, true, 400), 320);
  assert.equal(getTrainerWpm(300, 1200000, true, 350), 350);

  assert.equal(getAdaptiveMultiplier(true, 0), 1);
  assert.ok(Math.abs(getAdaptiveMultiplier(true, 2) - 0.84) < 0.001);

  const delay = calculateStepDelayMs(
    [
      {
        index: 0,
        text: 'test',
        paragraphIndex: 0,
        sentenceIndex: 0,
        isParagraphEnd: false,
        isSentenceEnd: false,
      },
    ],
    {
      targetWpm: 300,
      smartPause: false,
      rampUpEnabled: false,
      rampUpDurationSec: 30,
      elapsedPlaybackMs: 0,
    }
  );
  assert.equal(delay, 200);
});
