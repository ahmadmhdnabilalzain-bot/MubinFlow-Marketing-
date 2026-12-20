// The form elements as a unit of the generic check runner.
import { join } from "node:path";
import { verdictsFor, type Record1, type Unit, type Verdict }
  from "../check";
import { FORM_ELEMENTS } from "./specs";

const here = new URL(".", import.meta.url).pathname.replace(/\/$/, "");
export const ROOT = join(here, "../../../../..");
/** This unit's own record file (one file per unit, read by kind). */
export const RECORD_FILE = join(ROOT,
  "org/element-library/ui-elements-lib2a.json");

export function recordOf(id: string, family: string,
  checks: Record<string, Verdict>): Record1 {
  return { id: `forms.${id}`, kind: "ui-elements", family,
    madeBy: "code: packages/ui-library/src/elements/forms",
    path: ["code:ui-library"], madeAt: new Date().toISOString()
      .slice(0, 10), costUsd: 0, inputs: [], licence: "ours-never-sold",
    checks };
}

export const UNIT: Unit = { dir: here, entry: join(here, "gallery-page.tsx"),
  kind: "ui-elements", record: recordOf,
  items: FORM_ELEMENTS.map((s) => ({ id: s.id, family: s.family })) };

export const verdicts = () => verdictsFor(UNIT);
