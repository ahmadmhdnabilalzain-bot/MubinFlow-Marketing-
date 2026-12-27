// Ordinary words hold nothing; a heard refusal does; a refusal said
// before any picture stands; a row closes when the hold is lifted.
import { describe, expect, it } from "vitest";
import {
  marketingMarkUploads, marketingPrint, marketingHeardWords,
} from "../../../src/marketing";
import { CLEAN, CLIENT, picture, rig } from "./order-pictures-rig";

const EVERYDAY = [
  "Thank you, great work", "When will the post go out?",
  "Looks good to me", "Can we talk tomorrow morning?",
  "The invoice is paid", "Please make the headline bigger",
  "Not sure about the blue, try green", "No rush, next week is fine",
  "We are closed on Friday", "Our new branch opens in Ajman",
  "شكرا، شغل ممتاز", "متى بينزل المنشور؟", "تمام، مشكورين",
  "ممكن نتكلم باكر الصبح؟", "دفعنا الفاتورة", "كبروا العنوان شوي",
  "ما في استعجال", "يوم الجمعة مسكرين", "الله يعطيكم العافية",
  "Good morning, any update?"];

async function inUse() {
  const t = await rig();
  const bytes = picture("y.png", "testsrc", "900x600");
  const file = await t.upload(bytes);
  await t.asked("picture", marketingPrint(bytes));
  await t.said("yes", "yes");
  const up = () => t.call({ do: "upload", name: "screen",
    shows: "their screen", file });
  expect((await up()).output.status).toBe("filed");
  await t.wrote("Noted.");
  const open = async () => {
    const l = await t.r.ports.store.list(CLIENT, "alarm",
      (a) => !a.closedAt && /^(consent words|order pictures) /
        .test(a.subject));
    return l.ok ? l.records.length : -1;
  };
  const heard = (words: string, second: "no" | "not_mentioned" | null) =>
    marketingHeardWords({ ...t.r.ports, second: second === null
      ? async () => { throw new Error("down"); }
      : async () => [{ picture: "*", says: second, condition: false }] },
    CLIENT, "page/talk", t.stamp(), words);
  return { t, up, heard, open };
}

// in halves: all twenty in one case passed the time limit on a busy machine
const HALVES = [["English", EVERYDAY.slice(0, 10)],
  ["Arabic and the rest", EVERYDAY.slice(10)]] as const;

describe.each(HALVES)("everyday messages, %s", (_, words10) => {
  it("hold nothing on a page, with a picture in use", async () => {
    const x = await inUse();
    for (const words of words10) {
      await x.heard(words, "not_mentioned");
      expect((await x.up()).output.status, words).toBe("filed");
      expect(await x.open(), words).toBe(0);
    }
  });

  it("hold nothing in the chat", async () => {
    const x = await inUse();
    for (const words of words10) {
      await x.t.said(words);
      expect((await x.up()).output.status, words).toBe("filed");
      expect(await x.open(), words).toBe(0);
    }
  });

  it("a no the reader hears on a page holds", async () => {
    const x = await inUse();
    await x.heard("Keep that one between us", "no");
    expect((await x.up()).output.status).toBe("refused");
    expect(await x.open()).toBeGreaterThan(0);
  });
});

describe("a row closes when the hold is lifted", () => {
  it("the reader was down, then hears nothing", async () => {
    const x = await inUse();
    await x.heard("See you Sunday", null);
    expect(await x.open()).toBeGreaterThan(0);
    const l = await x.t.r.ports.store.list(CLIENT, "consent-read",
      (r) => !r.done);
    const r = l.ok ? l.records[0]!.record : undefined;
    await marketingHeardWords({ ...x.t.r.ports, second: async () =>
      [{ picture: "*", says: "not_mentioned" as const,
        condition: false }] }, CLIENT, r!.chat, r!.at, r!.words!);
    expect((await x.up()).output.status).toBe("filed");
    expect(await x.open()).toBe(0);
  });
});

describe("a refusal before any picture", () => {
  const WORDS = ["Never use photos with my kids in them",
    "لا تستخدمون صور عيالي ابدا"];

  it.each(WORDS)("every later upload waits: %s", async (words) => {
    const t = await rig();
    await marketingHeardWords(t.r.ports, CLIENT, "page/talk", t.stamp(),
      words);
    const bytes = picture("k.png", "testsrc", "900x600");
    const ref = await t.upload(bytes);
    const mark = () => marketingMarkUploads({ ports: t.r.ports,
      looker: async () => CLEAN }, { client: CLIENT, order: "o1",
      service: "website", uploads: [{ name: "k.png", ref, read: true,
        look: CLEAN, at: t.stamp() }] } as never, t.stamp());
    expect((await mark())[0]!.use?.allowed).toBe(false);
    await t.asked("picture", marketingPrint(bytes));
    await t.said("yes", "yes");
    expect((await mark())[0]!.use?.allowed).toBe(true);
  });
});
