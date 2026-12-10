// A look file: a 3D LUT in the Adobe/Iridas `.cube` text form (the
// form ffmpeg's lut3d filter reads; format read 2026-12-10 from the
// Adobe Cube LUT specification 1.0). It is checked here before ffmpeg
// is asked, so a broken look is refused with its reason.
import fs from "node:fs";

export type Look = { file: string; size: number; title: string };

export type LookAnswer = { ok: true; look: Look }
  | { ok: false; why: string };

/** Reads a look file and checks it: a size from 2 to 256, a domain of
 * 0..1, and exactly size^3 rows of three numbers within the domain. */
export function readLook(file: string): LookAnswer {
  let text: string;
  try {
    text = fs.readFileSync(file, "utf8");
  } catch {
    return { ok: false, why: `the look file ${file} cannot be read` };
  }
  let size = 0;
  let title = "";
  let rows = 0;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const key = line.split(/\s+/)[0]!;
    if (key === "TITLE") title = line.slice(5).trim().replace(/"/g, "");
    else if (key === "LUT_3D_SIZE") size = Number(line.split(/\s+/)[1]);
    else if (key === "LUT_1D_SIZE") {
      return { ok: false, why: "a 1D look is not used here; give a "
        + "3D look (LUT_3D_SIZE)" };
    } else if (key === "DOMAIN_MIN" || key === "DOMAIN_MAX") {
      const v = line.split(/\s+/).slice(1).map(Number);
      const want = key === "DOMAIN_MIN" ? 0 : 1;
      if (v.length !== 3 || v.some((x) => x !== want)) {
        return { ok: false, why: `${key} must be ${want} ${want} `
          + `${want}; other domains are not supported` };
      }
    } else {
      const v = line.split(/\s+/).map(Number);
      if (v.length !== 3 || v.some((x) => !Number.isFinite(x)
        || x < 0 || x > 1)) {
        return { ok: false, why: `look row ${rows + 1} is not three `
          + "numbers between 0 and 1" };
      }
      rows++;
    }
  }
  if (!Number.isInteger(size) || size < 2 || size > 256) {
    return { ok: false, why: "the look has no valid LUT_3D_SIZE "
      + "(a whole number from 2 to 256)" };
  }
  if (rows !== size ** 3) {
    return { ok: false, why: `the look has ${rows} rows; a size `
      + `${size} look needs ${size ** 3}` };
  }
  return { ok: true, look: { file, size, title } };
}
