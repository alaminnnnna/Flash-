import { splitGraphemes } from '../utils/graphemes';

export interface Token {
  index: number;
  text: string;
  paragraphIndex: number;
  sentenceIndex: number;
  isParagraphEnd: boolean;
  isSentenceEnd: boolean;
  isSplitPart?: boolean;
}

export interface ParagraphInfo {
  index: number;
  startToken: number;
  endToken: number;
  text: string;
}

export interface ChapterMarker {
  tokenIndex: number;
  paragraphIndex: number;
  label: string;
}

export interface TokenizedDocument {
  tokens: Token[];
  paragraphs: ParagraphInfo[];
  sentenceStarts: number[];
  paragraphStarts: number[];
  chapterMarkers: ChapterMarker[];
  totalWords: number;
}

const SENTENCE_END_RE = /[.!?।॥]["'”’)\]]*$/;
const URL_RE = /^(https?:\/\/|www\.)/i;
const CHAPTER_RE = /^(chapter\s+\w+|part\s+\w+|section\s+\w+|অধ্যায়\s+[\u09E6-\u09EF\w]+|#{1,3}\s+.+)$/i;
const MAX_WORD_CLUSTERS = 20;
const SPLIT_CHUNK_SIZE = 16;

function splitLongWord(word: string): string[] {
  const clusters = splitGraphemes(word);
  if (clusters.length <= MAX_WORD_CLUSTERS) {
    return [word];
  }

  if (URL_RE.test(word)) {
    const parts: string[] = [];
    let current = '';
    for (const ch of clusters) {
      current += ch;
      if (
        current.length >= SPLIT_CHUNK_SIZE ||
        (current.length >= 10 && (ch === '/' || ch === '?' || ch === '&'))
      ) {
        parts.push(current);
        current = '';
      }
    }
    if (current) parts.push(current);
    return parts;
  }

  if (word.includes('-')) {
    const segments = word.split(/(-)/).filter(Boolean);
    const merged: string[] = [];
    let buffer = '';
    for (const seg of segments) {
      if (seg === '-') {
        buffer += '-';
        continue;
      }
      if (splitGraphemes(buffer + seg).length <= MAX_WORD_CLUSTERS) {
        buffer += seg;
      } else {
        if (buffer) merged.push(buffer);
        buffer = seg;
      }
    }
    if (buffer) merged.push(buffer);
    const finalParts: string[] = [];
    for (const m of merged) {
      const mClusters = splitGraphemes(m);
      if (mClusters.length <= MAX_WORD_CLUSTERS) {
        finalParts.push(m);
      } else {
        for (let i = 0; i < mClusters.length; i += SPLIT_CHUNK_SIZE) {
          const slice = mClusters.slice(i, i + SPLIT_CHUNK_SIZE).join('');
          finalParts.push(i + SPLIT_CHUNK_SIZE < mClusters.length ? `${slice}-` : slice);
        }
      }
    }
    return finalParts;
  }

  const chunks: string[] = [];
  for (let i = 0; i < clusters.length; i += SPLIT_CHUNK_SIZE) {
    const slice = clusters.slice(i, i + SPLIT_CHUNK_SIZE).join('');
    chunks.push(i + SPLIT_CHUNK_SIZE < clusters.length ? `${slice}-` : slice);
  }
  return chunks;
}

/**
 * Tokenizes plain text into an array of word tokens with paragraph, sentence, and chapter metadata.
 * Fast linear pass suitable for 100k+ word documents.
 */
export function tokenizeText(rawText: string): TokenizedDocument {
  const normalized = rawText.replace(/\r\n?/g, '\n').trim();
  if (!normalized) {
    return {
      tokens: [],
      paragraphs: [],
      sentenceStarts: [],
      paragraphStarts: [],
      chapterMarkers: [],
      totalWords: 0,
    };
  }

  const rawParagraphs = normalized
    .split(/\n+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  const tokens: Token[] = [];
  const paragraphs: ParagraphInfo[] = [];
  const sentenceStarts: number[] = [];
  const paragraphStarts: number[] = [];
  const chapterMarkers: ChapterMarker[] = [];

  let currentSentenceIndex = 0;
  let expectingSentenceStart = true;

  for (let pIdx = 0; pIdx < rawParagraphs.length; pIdx++) {
    const rawPara = rawParagraphs[pIdx];
    const isChapterHeading = rawPara.length <= 80 && CHAPTER_RE.test(rawPara);
    const cleanedPara = rawPara.replace(/^#{1,6}\s+/, '');
    const rawWords = cleanedPara.split(/\s+/).filter((w) => w.length > 0);
    if (rawWords.length === 0) continue;

    const pStartToken = tokens.length;
    paragraphStarts.push(pStartToken);

    if (isChapterHeading) {
      chapterMarkers.push({
        tokenIndex: pStartToken,
        paragraphIndex: paragraphs.length,
        label: cleanedPara.slice(0, 48),
      });
    }

    for (let wIdx = 0; wIdx < rawWords.length; wIdx++) {
      const rawWord = rawWords[wIdx];
      const parts = splitLongWord(rawWord);

      for (let partIdx = 0; partIdx < parts.length; partIdx++) {
        const part = parts[partIdx];
        const isLastPart = partIdx === parts.length - 1;
        const isSentenceEnd = isLastPart && SENTENCE_END_RE.test(rawWord);

        if (expectingSentenceStart) {
          sentenceStarts.push(tokens.length);
          expectingSentenceStart = false;
        }

        tokens.push({
          index: tokens.length,
          text: part,
          paragraphIndex: paragraphs.length,
          sentenceIndex: currentSentenceIndex,
          isParagraphEnd: false,
          isSentenceEnd,
          isSplitPart: parts.length > 1,
        });

        if (isSentenceEnd) {
          currentSentenceIndex += 1;
          expectingSentenceStart = true;
        }
      }
    }

    const pEndToken = tokens.length - 1;
    if (pEndToken >= pStartToken) {
      tokens[pEndToken].isParagraphEnd = true;
      if (!expectingSentenceStart) {
        currentSentenceIndex += 1;
        expectingSentenceStart = true;
      }

      paragraphs.push({
        index: paragraphs.length,
        startToken: pStartToken,
        endToken: pEndToken,
        text: cleanedPara,
      });
    }
  }

  return {
    tokens,
    paragraphs,
    sentenceStarts,
    paragraphStarts,
    chapterMarkers,
    totalWords: tokens.length,
  };
}
