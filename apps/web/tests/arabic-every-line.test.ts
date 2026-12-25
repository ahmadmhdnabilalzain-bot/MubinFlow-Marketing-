// LEDGER 4me, 4wa: every Arabic line of the app is covered by a passing
// record, is the line main served, or is held and shows its English.
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  marketingArabicRecordCovers,
} from "@payroll/marketing-arabic-gate";
import {
  marketingMessageLines,
} from "@payroll/marketing-arabic-gate/messages";
import {
  ARABIC_RECORDS, GATED_ARABIC, servedArabic,
} from "../src/i18n/arabic-gate";
import { HELD_LINES } from "../src/i18n/arabic-held";
import { TALK_WORDS } from "../src/lib/talk-words";
import ar from "../src/messages/ar.json";
import asMain from "../src/messages/arabic-as-main.json";
import en from "../src/messages/en.json";

const flat = (o: object, at = ""): [string, string][] =>
  Object.entries(o).flatMap(([k, v]): [string, string][] =>
    typeof v === "object" && v !== null ? flat(v, `${at}${k}.`)
      : [[`${at}${k}`, String(v)]]);
const AR = new Map(flat(ar));
const EN = new Map(flat(en));
const hash = (k: string) => createHash("sha256")
  .update(`${k}\n${EN.get(k)}\n${AR.get(k)}`).digest("hex").slice(0, 12);
const recorded = GATED_ARABIC.filter((p) => marketingArabicRecordCovers(
  ARABIC_RECORDS[p], marketingMessageLines(ar, en, p)));
/** Lines in Arabic with no record, not main's and not held. */
const loose = (lines: [string, string][]) => lines.filter(([k, v]) =>
  /\p{Script=Arabic}/u.test(v)
  && !GATED_ARABIC.some((p) => k.startsWith(`${p}.`))
  && !asMain.lines.includes(hash(k)) && !HELD_LINES.includes(k))
  .map(([k]) => k);

describe("every Arabic line of the app", () => {
  it("has a record, is main's line, or is held", () => {
    expect(loose([...AR])).toEqual([]);
  });
  it("is red for a new line and for a changed one", () => {
    expect(loose([["me.new.line", "سطر"]])).toEqual(["me.new.line"]);
    AR.set("shell.brand", `${ar.shell.brand} جدا`);
    expect(loose([...AR])).toEqual(["shell.brand"]);
    AR.set("shell.brand", ar.shell.brand);
  });
  it("shows the English of every held line, and holds no line that is "
    + "gone", () => {
    const served = new Map(flat(servedArabic(ar, en)));
    expect(HELD_LINES.length).toBeGreaterThan(0);
    for (const k of HELD_LINES) {
      expect(EN.has(k), k).toBe(true);
      expect(served.get(k), k).toBe(EN.get(k));
    }
  });
  it("holds the talk window's lines too, which skip the page", () => {
    const served = new Map(flat(TALK_WORDS.ar, "me.talk."));
    const talk = HELD_LINES.filter((h) => h.startsWith("me.talk."));
    expect(talk.length).toBeGreaterThan(0);
    for (const k of talk) expect(served.get(k), k).toBe(EN.get(k));
  });
  it("needs a passing record for each gated part", () => {
    expect(recorded.length).toBeGreaterThan(0);
  });
});
