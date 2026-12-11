// APCA lightness contrast (Lc), method of APCA-W3 0.0.98G-4g, written
// here in our own code. Lc is signed: positive for dark text on a
// light ground, negative for light text on a dark ground. Use the
// size of Lc, beside WCAG 2.x, never instead of it.
import { hexToRgb } from "./colour";

const BLK_THRS = 0.022, BLK_CLMP = 1.414, DELTA_MIN = 0.0005;
const SCALE = 1.14, LO_CLIP = 0.1, LO_OFFSET = 0.027;

function screenY(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  const y = 0.2126729 * (r / 255) ** 2.4 + 0.7151522 * (g / 255) ** 2.4
    + 0.072175 * (b / 255) ** 2.4;
  return y < BLK_THRS ? y + (BLK_THRS - y) ** BLK_CLMP : y;
}

/** APCA Lc of text colour `text` on ground `ground` (hex). */
export function apcaLc(text: string, ground: string): number {
  const yt = screenY(text), yb = screenY(ground);
  if (Math.abs(yb - yt) < DELTA_MIN) return 0;
  if (yb > yt) {
    const s = (yb ** 0.56 - yt ** 0.57) * SCALE;
    return s < LO_CLIP ? 0 : (s - LO_OFFSET) * 100;
  }
  const s = (yb ** 0.65 - yt ** 0.62) * SCALE;
  return s > -LO_CLIP ? 0 : (s + LO_OFFSET) * 100;
}

/** Lc sizes to aim for, by use. Our reading of the published
 * guidance: body text 75, large or bold text 60, other text 45,
 * non-text marks 30. */
export const LC_NEED = { body: 75, large: 60, other: 45, mark: 30 };
export type LcUse = keyof typeof LC_NEED;
