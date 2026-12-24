// The alpha of a cut-out, read from the file and not from a preview.
// The maker treats alpha under 16 as empty: a cut-out has some of the
// picture under it and some at or over it.
import { decodePng } from "../../../tools/lib/texture/png.mjs";

const EMPTY_UNDER = 16;

/** Why these bytes are not a cut-out, or null when they are one. */
export function alphaFault(bytes: Uint8Array): string | null {
  if (bytes[0] !== 0x89) return "no alpha channel, the file is not a png";
  const png = decodePng(Buffer.from(bytes));
  if (png.channels !== 4 || png.bits !== 8) {
    return "no 8-bit alpha channel in the png";
  }
  let clear = false, solid = false;
  for (let i = 3; i < png.data.length && !(clear && solid); i += 4) {
    if (png.data[i]! < EMPTY_UNDER) clear = true;
    else solid = true;
  }
  if (!clear) return "its alpha is solid everywhere, no background is clear";
  return solid ? null : "its alpha is empty everywhere, nothing is in it";
}
