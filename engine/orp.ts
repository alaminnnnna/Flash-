import { isBanglaText, isPunctuationCluster, splitGraphemes } from '../utils/graphemes';

export type LanguageMode = 'auto' | 'english' | 'bangla';

export interface OrpParts {
  left: string;
  orp: string;
  right: string;
  orpIndex: number;
  clusters: string[];
  isBangla: boolean;
}

/**
 * Computes ORP index for Latin words based on core character length:
 * length 1 -> 0; 2-5 -> 1; 6-9 -> 2; 10-13 -> 3; 14+ -> 4
 */
export function getLatinOrpOffset(coreLength: number): number {
  if (coreLength <= 1) return 0;
  if (coreLength <= 5) return 1;
  if (coreLength <= 9) return 2;
  if (coreLength <= 13) return 3;
  return 4;
}

/**
 * Computes ORP index for Bangla words at ~35% of the grapheme cluster count.
 */
export function getBanglaOrpOffset(coreClusterCount: number): number {
  if (coreClusterCount <= 1) return 0;
  return Math.min(coreClusterCount - 1, Math.floor(coreClusterCount * 0.35));
}

export function computeOrp(word: string, languageMode: LanguageMode = 'auto'): OrpParts {
  if (!word) {
    return { left: '', orp: '', right: '', orpIndex: 0, clusters: [], isBangla: false };
  }

  const useBangla =
    languageMode === 'bangla' || (languageMode === 'auto' && isBanglaText(word));

  const clusters = splitGraphemes(word, useBangla ? 'bn' : 'en');
  if (clusters.length === 0) {
    return { left: '', orp: '', right: '', orpIndex: 0, clusters: [], isBangla: useBangla };
  }

  let leadingCount = 0;
  while (leadingCount < clusters.length && isPunctuationCluster(clusters[leadingCount])) {
    leadingCount++;
  }

  let trailingCount = 0;
  while (
    trailingCount < clusters.length - leadingCount &&
    isPunctuationCluster(clusters[clusters.length - 1 - trailingCount])
  ) {
    trailingCount++;
  }

  const coreLength = clusters.length - leadingCount - trailingCount;

  let orpIndex: number;
  if (coreLength <= 0) {
    // Token is purely punctuation/symbols
    orpIndex = Math.floor(clusters.length / 2);
  } else {
    const coreOffset = useBangla
      ? getBanglaOrpOffset(coreLength)
      : getLatinOrpOffset(coreLength);
    orpIndex = leadingCount + coreOffset;
  }

  orpIndex = Math.max(0, Math.min(clusters.length - 1, orpIndex));

  return {
    left: clusters.slice(0, orpIndex).join(''),
    orp: clusters[orpIndex] ?? '',
    right: clusters.slice(orpIndex + 1).join(''),
    orpIndex,
    clusters,
    isBangla: useBangla,
  };
}

/**
 * Computes ORP parts for a chunk of 1, 2, or 3 words.
 * In chunk mode, ORP is calculated on the chunk's central word,
 * keeping the central word's ORP letter anchored at the stage center.
 */
export function computeChunkOrp(
  words: string[],
  languageMode: LanguageMode = 'auto'
): OrpParts {
  const validWords = words.filter((w) => w.length > 0);
  if (validWords.length === 0) {
    return { left: '', orp: '', right: '', orpIndex: 0, clusters: [], isBangla: false };
  }
  if (validWords.length === 1) {
    return computeOrp(validWords[0], languageMode);
  }

  // Central word: for 3 words -> index 1; for 2 words -> index 0 (or central anchor)
  const centerIdx = Math.floor((validWords.length - 1) / 2);
  const centerOrp = computeOrp(validWords[centerIdx], languageMode);

  const prefixWords = validWords.slice(0, centerIdx).join(' ');
  const suffixWords = validWords.slice(centerIdx + 1).join(' ');

  return {
    left: prefixWords ? `${prefixWords} ${centerOrp.left}` : centerOrp.left,
    orp: centerOrp.orp,
    right: suffixWords ? `${centerOrp.right} ${suffixWords}` : centerOrp.right,
    orpIndex: centerOrp.orpIndex,
    clusters: centerOrp.clusters,
    isBangla: centerOrp.isBangla,
  };
}
