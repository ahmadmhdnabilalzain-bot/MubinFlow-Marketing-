// Arabic-safe split text for motion. It reuses split-text.ts, which
// never cuts a joined script below the word, and adds what motion
// needs: no letter spacing on joined text (it breaks the joins) and the
// parts marked so a block can animate them.
import { isCursive, splitElement, type Split, type SplitMode } from
  "../split-text";

export interface SafeSplit extends Split { cursive: boolean }

export function splitSafe(el: HTMLElement, want: SplitMode): SafeSplit {
  const cursive = isCursive(el.textContent ?? "");
  const s = splitElement(el, want);
  if (cursive) {
    el.style.letterSpacing = "0";
    el.style.setProperty("font-kerning", "normal");
  }
  s.parts.forEach((p, i) => p.style.setProperty("--i", String(i)));
  return { ...s, cursive, revert: () => {
    s.revert();
    el.style.removeProperty("letter-spacing");
    el.style.removeProperty("font-kerning");
  } };
}

// Axes a block may animate. Joined scripts keep weight only: a width or
// tracking axis would pull the letters apart.
export function allowedAxes(cursive: boolean,
  axes: Record<string, number>): Record<string, number> {
  if (!cursive) return axes;
  return "wght" in axes ? { wght: axes.wght! } : {};
}
