const BANGLA_RANGE_RE = /[\u0980-\u09FF]/;
const VIRAMA = '\u09CD'; // Bangla Hasanta (হসন্ত)
const LEADING_PUNCT_RE = /^[\p{P}\p{S}]+$/u;

// Cache Intl.Segmenter instances per locale to keep tokenization/ORP fast
const segmenterCache = new Map<string, Intl.Segmenter>();

function getSegmenter(locale: string): Intl.Segmenter | null {
  if (typeof Intl === 'undefined' || typeof Intl.Segmenter !== 'function') {
    return null;
  }
  let seg = segmenterCache.get(locale);
  if (!seg) {
    seg = new Intl.Segmenter(locale, { granularity: 'grapheme' });
    segmenterCache.set(locale, seg);
  }
  return seg;
}

export function isBanglaText(text: string): boolean {
  return BANGLA_RANGE_RE.test(text);
}

/**
 * Splits a string into grapheme clusters.
 * For Bangla, ensures conjuncts (consonant + virama \u09CD + consonant + optional vowel signs)
 * are kept intact as single visual clusters across all JS engines/ICU versions.
 */
export function splitGraphemes(text: string, locale?: string): string[] {
  if (!text) return [];

  const resolvedLocale = locale ?? (isBanglaText(text) ? 'bn' : 'en');
  const segmenter = getSegmenter(resolvedLocale);

  const rawSegments: string[] = segmenter
    ? Array.from(segmenter.segment(text), (s) => s.segment)
    : Array.from(text);

  if (resolvedLocale !== 'bn' && !isBanglaText(text)) {
    return rawSegments;
  }

  // Merge Bangla conjuncts: if a cluster ends with Hasanta (\u09CD) or ZWJ/ZWNJ following Hasanta,
  // merge it with the following cluster so conjuncts never split across JS/ICU versions.
  const merged: string[] = [];
  for (let i = 0; i < rawSegments.length; i++) {
    let current = rawSegments[i];
    while (
      i + 1 < rawSegments.length &&
      ((current.endsWith(VIRAMA) && BANGLA_RANGE_RE.test(rawSegments[i + 1])) ||
        (current.endsWith(VIRAMA) && (rawSegments[i + 1] === '\u200D' || rawSegments[i + 1] === '\u200C')) ||
        ((current.endsWith('\u200D') || current.endsWith('\u200C')) &&
          current.includes(VIRAMA) &&
          BANGLA_RANGE_RE.test(rawSegments[i + 1])))
    ) {
      i += 1;
      current += rawSegments[i];
    }
    merged.push(current);
  }

  return merged;
}

export function isPunctuationCluster(cluster: string): boolean {
  if (!cluster) return false;
  // Bangla danda (।) and double danda (॥) are punctuation
  if (cluster === '।' || cluster === '॥') return true;
  return LEADING_PUNCT_RE.test(cluster);
}
