// LEDGER 4ng: the phone frame rate and the weight of each effect are
// measured (tools/effects-measure.mjs) and filed in lab/w-effects-beat/
// measures.json; the weight is held to a limit here. The rate is from
// software WebGL, a floor for a phone's chip, so it is filed, not
// limited.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MARKETING_EFFECT_NAMES } from "../src/effects";

const file = path.resolve(__dirname,
  "../../../lab/w-effects-beat/measures.json");
type Row = { effect: string; fps: number; live: boolean;
  snippetKb: number; pageGzipKb: number; firstLoadKb: number };
const read = (f: string) => JSON.parse(readFileSync(f, "utf8")) as
  { rows: Row[] };
/** The lifted effects (w-effects-lift) were measured again, in their
 * own file; its rows stand in for the earlier file's. */
const lift = read(path.resolve(__dirname,
  "../../../lab/w-effects-lift/measures.json"));
const m = { rows: [...lift.rows, ...read(file).rows.filter((x) =>
  !lift.rows.some((y) => y.effect === x.effect))] };
/** The most an effect's page may weigh on first load, in KB: the page
 * compressed, its still and, for the card effects, its atlas. */
const MAX_FIRST_LOAD_KB = 700;
const MAX_SNIPPET_KB = 40;

describe("the phone measures", () => {
  for (const name of MARKETING_EFFECT_NAMES) {
    const r = m.rows.find((x) => x.effect === name);
    it(`${name}: was measured live on the phone viewport`, () => {
      expect(r, `${name} has no measure`).toBeDefined();
      expect(r!.live).toBe(true);
      expect(r!.fps).toBeGreaterThan(0);
    });
    it(`${name}: stays within the weight limit`, () => {
      expect(r!.snippetKb).toBeLessThanOrEqual(MAX_SNIPPET_KB);
      expect(r!.firstLoadKb).toBeLessThanOrEqual(MAX_FIRST_LOAD_KB);
    });
  }
});
