// What a client may read of a council refusal: the plain line, in both
// languages, never the precise reason (which keeps its ledger id).
import {
  marketingClientArabicLines, marketingClientArabicShown,
} from "@payroll/contract";
import { describe, expect, it } from "vitest";
import {
  marketingCouncilPreflight, marketingCouncilPreflightSplit,
} from "../../src/marketing";
import { input, member, three } from "./council-kit";

const words = new URL("../../../../tools/lib/client-words.mjs",
  import.meta.url).href;
type Check = (t: string, o?: { strict: boolean }) => string[];
const checker = async (): Promise<Check> =>
  ((await import(/* @vite-ignore */ words)) as
    { clientWordProblems: Check }).clientWordProblems;

describe("the council's refusals in two voices", () => {
  const bad = { ...input, job: "C-0001-J001",
    statements: input.statements.slice(0, 2) };
  const seats = [member("alpha", { model: "haiku-x", vendor: "a" }),
    member("beta", { model: "haiku-x", vendor: "a" })];
  it("keep the precise reason apart from the client's line", () => {
    const got = marketingCouncilPreflightSplit(bad, seats);
    expect(got.map((p) => p.id)).toEqual(["statements-few", "cheap-seat",
      "members-few", "models-few"]);
    expect(got.map((p) => p.internal))
      .toEqual(marketingCouncilPreflight(bad, seats));
    expect(got.find((p) => p.id === "cheap-seat")?.internal)
      .toMatch(/LEDGER 4db/);
  });
  it("say only plain words to the client, in English and Arabic",
    async () => {
      const clean = await checker();
      for (const p of marketingCouncilPreflightSplit(bad, seats)) {
        for (const t of [p.client.en, p.client.ar]) {
          expect(clean(t, { strict: true }), t).toEqual([]);
        }
        // 4me: Arabic is shown only once its group has a gate record.
        expect(/[\u0600-\u06ff]/.test(p.client.ar)).toBe(
          marketingClientArabicShown("refusal"));
        expect(p.client.en).not.toBe(p.internal);
      }
      for (const l of marketingClientArabicLines("refusal")) {
        expect(clean(l.ar, { strict: true }), l.id).toEqual([]);
        expect(l.ar).toMatch(/[\u0600-\u06ff]/);
      }
    });
  it("find nothing for a sound order", () => {
    expect(marketingCouncilPreflightSplit(input, three())).toEqual([]);
  });
});
