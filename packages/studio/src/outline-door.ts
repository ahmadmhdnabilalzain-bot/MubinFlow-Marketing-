// A write-on draws path data, so its outline must be our own shaping
// of its own word: any other path is a drawing (5ad). Checked here,
// before every render, still and measure (all go through prepare).
import { outlineText } from '../../vector-kit/src/index';
import { DRAWN_WHY } from './drawn';
import { outlineOf } from './families/write-on/outline';
import type { Composition } from './schema';

const FONT_OF: Record<string, string> = { en: 'noto-sans-bold',
  ar: 'noto-sans-arabic-bold' };
const UNITS = 200;
/** Numbers may differ by the rounding a caller filed them with. */
const NEAR = 0.11;
const NUMBER = /-?\d+(\.\d+)?/g;

function sameDrawing(a: string, b: string): boolean {
  if (a.replace(NUMBER, '#') !== b.replace(NUMBER, '#')) return false;
  const other = b.match(NUMBER) ?? [];
  return (a.match(NUMBER) ?? []).every((n, i) =>
    Math.abs(Number(n) - Number(other[i])) <= NEAR);
}

async function isItsWord(props: Record<string, unknown>): Promise<boolean> {
  const t = props.text as { text?: unknown; lang?: unknown } | null;
  const font = FONT_OF[String(t?.lang)];
  if (!font || typeof t?.text !== 'string') return false;
  const run = await outlineText(font, t.text, UNITS);
  return sameDrawing(outlineOf(run).d, String(props.outline));
}

export async function checkOutlines(c: Composition): Promise<void> {
  for (const clip of c.tracks.flatMap((t) => t.clips)) {
    if (clip.component !== 'write-on') continue;
    if (!await isItsWord(clip.props ?? {})) {
      throw new Error(`clip "${clip.id}" (write-on): the outline is not `
        + `the shaping of its own text (vector-kit, ${UNITS} units); `
        + DRAWN_WHY);
    }
  }
}
