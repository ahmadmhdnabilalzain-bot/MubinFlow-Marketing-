// What may raise a level 1 alert, what the client is told, and the one
// ask for a cause when comments turn and none is filed.
import { describe, expect, it } from "vitest";
import type { CrisisCause } from "../src/ads-crisis-cause";
import { crisisBaseline } from "../src/ads-crisis-signals";
import { recordedNegative } from "../src/ads-crisis";
import type { AdsInbound } from "../src/ads-ports";
import { crisis, say } from "./ads-crisis-kit";
import { at, C } from "./ads-kit";

const cause: CrisisCause = { id: "c1", at: at(20), by: "Owner",
  signedInAs: C, about: "all", words: "our delivery was late" };
/** Five writers; `words(i)` is what the i-th says. */
const five = (words: (i: number) => string): AdsInbound[] => Array.from(
  { length: 5 }, (_, i) => say(`m${i}`, words(i), at(29 + i / 10)));
async function watched(inbox: AdsInbound[], filed = [cause]) {
  const r = await crisis({ causes: async () => filed,
    baseline: async () => undefined });
  r.t.inbox = inbox;
  await r.watch(at(30));
  return r;
}
const asked = async (r: Awaited<ReturnType<typeof watched>>) =>
  (await r.msgs()).filter((m) => m.en.includes("Has something"));

describe("a level 1 alert from a trigger word", () => {
  it("never comes from one comment, or from praise", async () => {
    const one = await watched(five((i) => i ? "what time do you open"
      : "never again will I miss this, amazing"));
    expect(await one.open()).toEqual([]);
    const praise = await watched(five(() =>
      "never again will I miss this, amazing"));
    expect(await praise.open()).toEqual([]);
    expect(praise.calls).toEqual([]);
  });
  it("needs three writers on the triggering words", async () => {
    const two = await watched(five((i) => i < 2 ? "boycott them" : "ok"));
    expect(await two.open()).toEqual([]);
    const three = await watched(five((i) => i < 3 ? "boycott them" : "ok"));
    expect((await three.open()).map((a) => a.level)).toEqual([1]);
    const told = (await three.msgs()).find((m) =>
      m.en.includes("comments on"))!;
    expect(told.en).not.toContain("risen sharply");
  });
  it("asks once for a cause when none is filed", async () => {
    const r = await watched(five(() => "boycott them"), []);
    await r.watch(at(30.2));
    expect(await asked(r)).toHaveLength(1);
    expect((await r.state())!.asked).toBeDefined();
  });
});

describe("the usual rate, from the order's own earlier days", () => {
  const past = (n: number, hours: number) => Array.from({ length: n },
    (_, i) => say(`p${i}`, i % 10 ? "nice" : "terrible",
      at(-hours + i * (hours - 10) / n)));
  it("is none under the minimum", () => {
    expect(crisisBaseline(past(29, 400), at(0), recordedNegative))
      .toBeUndefined();
    expect(crisisBaseline(past(60, 100), at(0), recordedNegative))
      .toBeUndefined();
  });
  it("is the hourly mean and the usual negative share", () => {
    const b = crisisBaseline(past(60, 400), at(0), recordedNegative)!;
    expect(b.hourlyMean).toBeGreaterThan(0);
    expect(b.negativeShare).toBeCloseTo(0.1, 2);
  });
});

describe("the older days cannot be read", () => {
  it("still watches, without a usual rate, and says so once", async () => {
    const r = await crisis({ causes: async () => [cause],
      baseline: async () => { throw new Error("inbox is down"); } });
    r.t.inbox = five(() => "boycott them");
    await r.watch(at(30));
    await r.watch(at(30.2));
    expect((await r.open()).map((a) => a.level)).toEqual([1]);
    expect((await r.state())!.log.filter((x) =>
      x.what.includes("usual rate unread"))).toHaveLength(1);
  });
});
