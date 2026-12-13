import { countWords } from "../words";
import type { Hit } from "./doc-checks";

/** Family 11: a closing paragraph of four words or fewer, ending on a
 * full stop, that follows a paragraph of eight words or more. */
export function micDrop(text: string): Hit[] {
  const paras = [...text.matchAll(/[^\n]+(?:\n[^\n]+)*/gu)];
  if (paras.length < 2) return [];
  const last = paras[paras.length - 1]!;
  const before = paras[paras.length - 2]!;
  const tail = last[0].trim();
  if (!/[.。]$/u.test(tail) || countWords(tail) > 4) return [];
  if (countWords(before[0]) < 8) return [];
  return [{ index: last.index ?? 0, words: tail,
    why: "family 11, short line closing the paragraph above" }];
}
