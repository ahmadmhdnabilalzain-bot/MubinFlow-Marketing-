// What the three gap-lib units share: the spec type (with a mood list
// for the maker's picker) and the one unit builder for the check runner.
import { join } from "node:path";
import type { ReactElement } from "react";
import type { MarketingLang } from "../theme";
import { verdictsFor, type Record1, type Unit, type Verdict }
  from "./check";

export type KitMood = "calm" | "bold" | "editorial" | "playful" | "quiet"
  | "precise";

/** The same shape as the form elements, with a free family name and
 * the moods a maker may ask for. props: "name*|type|what it does". */
export type KitSpec = {
  id: string;
  name: string;
  family: string;
  mood: KitMood[];
  summary: string;
  props: string[];
  tune: string[];
  keyboard: string[];
  motion: string;
  sample: (lang: MarketingLang) => ReactElement;
};

const here = new URL(".", import.meta.url).pathname.replace(/\/$/, "");
export const ROOT = join(here, "../../../..");

/** One unit: its folder, its prefix and its own record file. */
export function kitUnit(folder: string, prefix: string, file: string,
  specs: KitSpec[]): Unit & { recordFile: string; prefix: string } {
  const dir = join(here, folder);
  const record = (id: string, family: string,
    checks: Record<string, Verdict>): Record1 => ({
    id: `${prefix}.${id}`, kind: "ui-elements", family,
    madeBy: `code: packages/ui-library/src/elements/${folder}`,
    path: ["code:ui-library"], madeAt: new Date().toISOString()
      .slice(0, 10), costUsd: 0, inputs: [], licence: "ours-never-sold",
    checks });
  return { dir, entry: join(dir, "gallery-page.tsx"), kind: "ui-elements",
    record, prefix, recordFile: join(ROOT, "org/element-library", file),
    items: specs.map((s) => ({ id: s.id, family: s.family })) };
}

export const kitVerdicts = (u: Unit) => verdictsFor(u);
