// Print output, step 1: a named CMYK profile, never "just CMYK".
// An ICC profile is a binary file; its header holds the colour space
// at byte 16 and the description tag names it (ICC.1:2010 section 7).
// The one profile we can name without a licence question is the one
// Ghostscript ships; a printer's own (for example FOGRA39) is passed
// in by file and keeps its own name. Read 2026-12-10:
// https://www.color.org/specification/ICC.1-2022-05.pdf
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PrintRefused } from "./print-run";

export interface PrintProfile {
  id: string;
  /** The description inside the profile file. */
  name: string;
  file: string;
  /** Highest total of C+M+Y+K, in percent, this job allows. */
  inkLimit: number;
}

const DIRS = [
  "/usr/share/color/icc/ghostscript",
  "/usr/share/ghostscript/10.02.1/iccprofiles",
  "/usr/share/ghostscript/iccprofiles",
];

/** Read the colour space and description of an ICC file. */
export function readIcc(file: string): { space: string; name: string } {
  const b = readFileSync(file);
  if (b.length < 132 || b.toString("latin1", 36, 40) !== "acsp") {
    throw new PrintRefused(`${file} is not an ICC profile`);
  }
  const space = b.toString("latin1", 16, 20).trim();
  const n = b.readUInt32BE(128);
  let name = "";
  for (let i = 0; i < n; i++) {
    const o = 132 + i * 12;
    if (b.toString("latin1", o, o + 4) !== "desc") continue;
    const at = b.readUInt32BE(o + 4);
    if (b.toString("latin1", at, at + 4) === "desc") {
      const len = b.readUInt32BE(at + 8);
      name = b.toString("latin1", at + 12, at + 12 + len - 1);
    } else {
      const len = b.readUInt32BE(at + 8);
      name = b.toString("utf16le", at + 12, at + 12 + len * 2)
        .replace(/\0/g, "");
    }
  }
  return { space, name: name || file };
}

/** Load a CMYK profile from a file, refusing anything else. */
export function loadProfile(file: string, id: string,
  inkLimit = 300): PrintProfile {
  if (!existsSync(file)) throw new PrintRefused(`no profile at ${file}`);
  const { space, name } = readIcc(file);
  if (space !== "CMYK") {
    throw new PrintRefused(`${name} is a ${space} profile, not CMYK`);
  }
  if (inkLimit < 100 || inkLimit > 400) {
    throw new PrintRefused(`ink limit ${inkLimit}% is not between ` +
      "100 and 400");
  }
  return { id, name, file, inkLimit };
}

/** The CMYK profile that ships with Ghostscript. */
export function bundledProfile(inkLimit = 300): PrintProfile {
  for (const d of DIRS) {
    const f = join(d, "default_cmyk.icc");
    if (existsSync(f)) return loadProfile(f, "gs-default-cmyk", inkLimit);
  }
  throw new PrintRefused("the Ghostscript CMYK profile was not found");
}
