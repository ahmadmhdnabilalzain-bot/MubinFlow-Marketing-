export type Scored = {
  id: string;
  /** 0..10, or null when the scorer gave none. */
  aesthetic: number | null;
  /** 0..10 prompt fit, or null when the scorer gave none. */
  fit: number | null;
  /** The scorer that produced the numbers, when known. */
  scorer?: string;
  /** Why a requested scorer was replaced by the statistics one. */
  fallback?: string;
};

export type Limits = {
  /** Drop a picture whose aesthetic score is below this. */
  minAesthetic?: number;
  /** Drop a picture whose prompt-fit score is below this. */
  minFit?: number;
};

export type Ranked = Scored & { rank: number; score: number };
export type Dropped = Scored & { reason: string };

/**
 * The screen's answer. `passes` is always false: a score orders
 * candidates and drops clear failures before the quality reviewer
 * sees them. It never passes work on its own.
 */
export type Screened = {
  passes: false;
  kept: Ranked[];
  dropped: Dropped[];
};

const mean = (xs: number[]): number =>
  xs.reduce((a, b) => a + b, 0) / xs.length;

function failure(s: Scored, lim: Limits): string | null {
  if (lim.minAesthetic !== undefined && s.aesthetic !== null
    && s.aesthetic < lim.minAesthetic) {
    return `aesthetic ${s.aesthetic} below ${lim.minAesthetic}`;
  }
  if (lim.minFit !== undefined && s.fit !== null
    && s.fit < lim.minFit) {
    return `fit ${s.fit} below ${lim.minFit}`;
  }
  return null;
}

/** A missing score never drops a picture; it just ranks by the rest. */
export function screen(items: Scored[], lim: Limits = {}): Screened {
  const kept: Omit<Ranked, "rank">[] = [];
  const dropped: Dropped[] = [];
  for (const s of items) {
    const reason = failure(s, lim);
    if (reason) { dropped.push({ ...s, reason }); continue; }
    const have = [s.aesthetic, s.fit].filter(
      (x): x is number => x !== null);
    kept.push({ ...s, score: have.length ? mean(have) : 0 });
  }
  kept.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  return {
    passes: false,
    kept: kept.map((k, i) => ({ ...k, rank: i + 1 })),
    dropped,
  };
}
