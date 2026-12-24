// What code once drew and may not (LEDGER 5bd): code sets lettering and
// lays out real or made pictures. It draws no object, figure or
// ornament. A design that needs such a mark gets it from a made picture.
export const DRAWN_MARKS = ["scribble", "circle", "arrow", "burst",
  "sparkle", "tape"] as const;

const WHY = "is drawn by code, which draws no object, figure or ornament "
  + "(5bd): put it in a made picture";

/** Families built around a drawn object: refused to everyone. */
export const DRAWN_FAMILIES: Record<string, string> = {
  mirror: `its hand mirror ${WHY}`,
};

/** Why a ready-made family is never a client's design (4tj). */
export const READY_MADE = "a ready-made layout is never offered (4tj): "
  + "each design is made for its client";

export const overlayRefusal = (layer: string): string =>
  `overlay: the ${layer} ${WHY}`;

/** Refuses a slide that asks for a drawn mark. */
export function assertNothingDrawn(asked: unknown): void {
  const list = (asked as { overlay?: { layer?: string }[] }).overlay;
  if (list?.length) {
    throw new Error(overlayRefusal(String(list[0]?.layer)));
  }
}
