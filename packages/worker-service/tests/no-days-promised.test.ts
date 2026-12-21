import { describe, expect, it } from "vitest";
import { AUTO_STEPS, CLIENT_STEPS } from "../src/order-steps";
import * as say from "../src/order-texts";
import { logoWords } from "../src/logo-words";
import { timePhrase } from "../src/step-times";

// LEDGER 4xm: outside the social packages no step promises days or a
// date for our own work. The client's own waits are not scanned here.
const DAYS = /\b(days?|weeks?|working days?|tomorrow)\b|\d{4}-\d{2}-\d{2}/i;

describe("no day or date is promised for our own work", () => {
  it("no automatic step carries a day count", () => {
    for (const [name, step] of Object.entries(AUTO_STEPS)) {
      expect(Object.keys(step).sort(), name).toEqual(["ar", "en"]);
    }
  });
  it("no step name or step line speaks of days", () => {
    for (const w of [...Object.values(AUTO_STEPS),
      ...Object.values(CLIENT_STEPS)]) {
      expect(w.en).not.toMatch(DAYS);
      expect(w.ar).not.toMatch(DAYS);
    }
  });
  const time = timePhrase(38);
  const texts = (): [string, { en: string; ar: string }][] => [
    ...Object.keys(AUTO_STEPS).flatMap((s): [string, { en: string;
      ar: string }][] => [[`website working ${s}`, say.working(s, time)],
      [`logo working ${s}`, logoWords.working(s, time)]]),
    ...Object.keys(CLIENT_STEPS).flatMap((s): [string, { en: string;
      ar: string }][] => [[`website needs ${s}`, say.needsYou(s, time)],
      [`logo needs ${s}`, logoWords.needsYou(s, time)]]),
    ["website finished", say.finished()],
    ["logo finished", logoWords.finished()],
  ];
  it("every order message says minutes or hours, not days or dates", () => {
    for (const [name, w] of texts()) {
      expect(w.en, name).not.toMatch(DAYS);
      expect(w.ar, name).not.toMatch(DAYS);
    }
  });
  it("the working lines carry the time left", () => {
    expect(say.working("website-build", time).en)
      .toContain("in about 38 minutes");
    expect(say.needsYou("pick", time).en).toContain("in about 38 minutes");
  });
});
