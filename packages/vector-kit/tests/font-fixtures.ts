// The two faces these tests read, put where the code looks for them, so
// that no test here reads the internet. Licence (OFL 1.1) beside each.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fontPath } from "../src/fonts";

export const FIXTURES = ["noto-sans-bold", "noto-kufi-arabic-bold"];
const here = join(dirname(fileURLToPath(import.meta.url)), "fonts");

export default function setup(): void {
  for (const id of FIXTURES) {
    const to = fontPath(id);
    if (existsSync(to)) continue;
    mkdirSync(dirname(to), { recursive: true });
    copyFileSync(join(here, `${id}.ttf`), to);
  }
}
