// The client is asked to tell it fully, never to be short (LEDGER 5dp):
// no line of any service's list asks for one sentence or a few words.
import { describe, expect, it } from "vitest";
import { MARKETING_INTAKE_SERVICES, MARKETING_INTAKE_FIELDS }
  from "@payroll/contract";
import { marketingIntakeLine }
  from "../../../src/marketing/services/intake-lines";

const SHORT = new RegExp("one (plain |short )?(sentence|line|word)\\b"
  + "|in a sentence|briefly|shortly|in short|a few words|keep it short",
"i");

describe("no line asks the client to be short", () => {
  it.each(MARKETING_INTAKE_SERVICES)("%s", (s) => {
    const f = MARKETING_INTAKE_FIELDS[s];
    for (const field of [...f.required, ...f.optional]) {
      const q = marketingIntakeLine(s, field);
      expect([q?.en, q?.ar].flat().join(" "), field).not.toMatch(SHORT);
    }
  });
});
