// The arithmetic of the home's viewer: which picture a key or a swipe
// asks for, and which two are decoded ahead.
export const stepIndex = (at: number, by: number, n: number) =>
  ((at + by) % n + n) % n;

/** -1, 1 or 0. "Next" lies to the left where reading runs that way. */
export const keyStep = (key: string, rtl: boolean): -1 | 0 | 1 => {
  const way = key === "ArrowRight" ? 1 : key === "ArrowLeft" ? -1 : 0;
  return rtl && way !== 0 ? (way === 1 ? -1 : 1) : way;
};

/** A level drag of 48 px or more; the picture follows the finger. */
export const swipeStep = (dx: number, dy: number,
  rtl: boolean): -1 | 0 | 1 => {
  if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy)) return 0;
  return (dx < 0) !== rtl ? 1 : -1;
};

export const neighbours = (at: number, n: number): number[] =>
  [...new Set([stepIndex(at, 1, n), stepIndex(at, -1, n)])]
    .filter((i) => i !== at);

export const WIDTHS = [320, 640, 960, 1600] as const;

export const sized = (src: string, w: number) =>
  `${src}${src.includes("?") ? "&" : "?"}w=${w}`;

export const srcSetOf = (src: string) =>
  WIDTHS.map((w) => `${sized(src, w)} ${w}w`).join(", ");

export const clock = (seconds: number) => {
  const s = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
