// The word net only asks: the second seat answers about the very
// sentence. Sentences said before any picture are kept until one comes.
// The asking is on file before the call leaves.
import { describe, expect, it } from "vitest";
import {
  marketingConsentDue, marketingHeardWords, marketingPrint,
} from "../../../src/marketing";
import { CLIENT, picture, rig } from "./order-pictures-rig";

type Is = "refusal" | "condition" | "unclear" | "not about it";
type Ask = { words?: string; sentences?: string[] | undefined };
const NO = /private|never|between us|لا تستخدمون/i;
/** It answers each sentence it is quoted, never one answer for all. */
const seat = (seen: string[][] = []) => async (i: Ask) => {
  seen.push(i.sentences ?? []);
  return { pictures: [{ picture: "*", condition: false,
    says: NO.test(i.words ?? "") ? "no" as const
      : "not_mentioned" as const }],
  sentences: (i.sentences ?? []).map((s, n) => ({ n, words: s,
    is: (NO.test(s) ? "refusal" : "not about it") as Is })) };
};

async function world() {
  const t = await rig();
  const bytes = picture("y.png", "testsrc", "900x600");
  const file = await t.upload(bytes);
  const up = () => t.call({ do: "upload", name: "screen",
    shows: "their screen", file });
  const status = async () => (await up()).output.status;
  const open = async () => {
    const l = await t.r.ports.store.list(CLIENT, "alarm",
      (a) => !a.closedAt && /^(consent words|order pictures) /
        .test(a.subject));
    return l.ok ? l.records.length : -1;
  };
  const hear = (second: unknown, words: string) => marketingHeardWords(
    { ...t.r.ports, second: second as never }, CLIENT, "page/talk",
    t.stamp(), words);
  const due = (second: unknown, hours: number) => marketingConsentDue(
    { ...t.r.ports, second: second as never }, CLIENT,
    new Date(Date.parse(t.stamp()) + hours * 3_600_000).toISOString(), 72);
  const yes = async () => {
    await t.asked("picture", marketingPrint(bytes));
    await t.said("yes", "yes");
  };
  return { t, bytes, status, open, hear, due, yes };
}
async function inUse() {
  const x = await world();
  await x.yes();
  expect(await x.status()).toBe("filed");
  await x.t.wrote("Noted.");
  return x;
}

const PASS = ["Don't worry, the photos look great",
  "No problem, I got the pictures", "ما عليكم، الصور وصلتني",
  "I'm not at the shop today, my son will open",
  "مو مشكلة، ولدي بيدفع باكر"];

describe("the net only asks", () => {
  it.each(PASS)("the seat says not about it: %s", async (words) => {
    const x = await inUse();
    await x.hear(seat(), words);
    expect(await x.status()).toBe("filed");
    expect(await x.open()).toBe(0);
  });

  it("the seat says refusal: held", async () => {
    const x = await inUse();
    await x.hear(seat(), "Never use my photo again");
    expect(await x.status()).toBe("refused");
    expect(await x.open()).toBeGreaterThan(0);
  });

  it("the seat is silent on the sentence: held", async () => {
    const x = await inUse();
    await x.hear(async () => [{ picture: "*", says: "not_mentioned",
      condition: false }], "Don't worry, the photos look great");
    expect(await x.status()).toBe("refused");
  });
});

describe("before any picture", () => {
  it.each(["No, I don't have any photos yet",
    "لا، ما عندي صور حالياً"])("nothing bought or held: %s", async (w) => {
    const x = await world();
    const seen: string[][] = [];
    await x.hear(seat(seen), w);
    expect(seen).toEqual([]);
    expect(await x.open()).toBe(0);
    // the first picture: not used until the kept sentence is asked
    expect(await x.status()).toBe("refused");
    await x.due(seat(seen), 0);
    expect(seen.length).toBeGreaterThan(0);
    expect(await x.status()).toBe("filed");
    expect(await x.open()).toBe(0);
  });

  it("a real early no holds; their own yes ends both rows", async () => {
    const x = await world();
    await x.hear(seat(), "Never use pictures of my daughter");
    expect(await x.status()).toBe("refused");
    await x.due(seat(), 0);
    expect(await x.status()).toBe("refused");
    expect(await x.open()).toBeGreaterThan(0);
    await x.yes();
    expect(await x.status()).toBe("filed");
    await x.due(seat(), 0);
    expect(await x.open()).toBe(0);
  });
});

describe("death during the second ask", () => {
  const WORDS = "Her face stays private";

  it("while it never answers, then asked again by the clock", async () => {
    const x = await inUse();
    void x.hear(() => new Promise(() => {}), WORDS);
    await new Promise((r) => setTimeout(r, 500));
    expect(await x.status()).toBe("refused");
    const seen: string[][] = [];
    await x.due(seat(seen), 2);
    expect(seen.length).toBe(1);
    expect(await x.status()).toBe("refused");
    expect(await x.open()).toBeGreaterThan(0);
  });

  it.each(["before the call", "after the answer"])(
    "killed %s: held, then answered", async (where) => {
      const x = await inUse();
      const store = x.t.r.ports.store;
      let dies = true;
      const broken = { ...x.t.r.ports, store: { ...store,
        create: (c: string, name: string, v: never) => {
          if (dies && name === "consent-said"
            && where === "after the answer"
            && (v as { subject: string }).subject !== "asking") {
            throw new Error("killed");
          }
          return store.create(c, name as never, v);
        } } };
      const second = where === "before the call"
        ? () => { if (dies) throw new Error("killed"); return seat()({ words:
          WORDS }); }
        : seat();
      await marketingHeardWords({ ...broken, second } as never, CLIENT,
        "page/talk", x.t.stamp(), WORDS).catch(() => undefined);
      expect(await x.status()).toBe("refused");
      dies = false;
      await x.due(seat(), 2);
      expect(await x.status()).toBe("refused");
      expect(await x.open()).toBeGreaterThan(0);
    });
});
