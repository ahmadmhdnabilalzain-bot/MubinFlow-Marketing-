// The lead's rulings on the review of the law reading: a video post is
// read with its spoken and on-screen words or not judged, the permit
// number counts in the length gate, and a number from the chat answers
// our own question and is told back.
import { describe, expect, it } from "vitest";
import { permitSaid, queuedMessages, type AdLawAsk, type AdLawVerdict }
  from "../src";
import { captionFaults } from "../src/social-caption-gate";
import { lawOfPiece } from "../src/social-law";
import { plain } from "../src/social-order-make";
import { at, C, ORDER, own, rig, START } from "./ads-kit";
import { act, piece, rig as socialRig, stub } from "./social-order-kit";

const AT = { page: "healthcare-advertising.md", line: 1, quote: "q" };
const NEED: AdLawVerdict = { verdict: "number", need: "medical-ad-permit",
  name: { en: "medical advertisement permit", ar: "تصريح" }, ...AT };
const FINE: AdLawVerdict = { verdict: "fine" };

const video = (script?: { en: string; ar: string }) => ({ ...piece("p1"),
  kind: "reel" as const, form: "motion" as const,
  ...(script ? { script } : {}) });
const ctx = (asked: AdLawAsk[]) => ({ client: C, regulated: true,
  p: { law: { read: async (q: AdLawAsk) => { asked.push(q);
    return FINE; } } } }) as never;

describe("the law read of a video post", () => {
  it("gets the spoken and on-screen words, en and ar", async () => {
    const asked: AdLawAsk[] = [];
    const script = { en: "Voice: hello\nOn-screen text: open daily",
      ar: "صوت: أهلاً" };
    expect((await lawOfPiece(ctx(asked), video(script))).ok).toBe(true);
    expect(asked[0]!.words).toEqual(expect.arrayContaining(
      [script.en, script.ar]));
  });

  it("is refused, unread, when the words are not with it", async () => {
    const asked: AdLawAsk[] = [];
    expect((await lawOfPiece(ctx(asked), video())).ok).toBe(false);
    expect(asked).toEqual([]);
  });

  it("carries the words the client approved", () => {
    const p = { ...video({ en: "old", ar: "old" }), status: "held",
      revised: 0, scripting: { text: { en: "new", ar: "جديد" } } };
    expect(plain(p as never).script).toEqual({ en: "new", ar: "جديد" });
  });
});

describe("the permit number and the caption limit", () => {
  it("has the writer shorten, never cutting the number", async () => {
    let long = "Fresh bread p1 ";
    while ((await captionFaults({ ...piece("p1"),
      caption: { en: `${long}daily ` } })).length === 0) long += "daily ";
    const s = stub({}, { regulated: true });
    const why: string[] = [];
    s.ports.law = { road: async () => "", read: async (q) =>
      q.words.join(" ").includes("p1")
        && !q.words.join(" ").includes("MOH-48213") ? NEED : FINE };
    s.ports.makeSet = async () => ({ ok: true, pieces: [{ ...piece("p1"),
      caption: { en: long, ar: "خبز p1" } }] });
    s.ports.repair = async (_c, _o, p, reasons) => { why.push(...reasons);
      return { ...p, caption: { en: "Fresh bread p1", ar: "خبز p1" } }; };
    const r = socialRig(s);
    await r.tick();
    act(s, { piece: "p1", kind: "permit-number", need: "medical-ad-permit",
      text: "MOH-48213" } as never);
    for (let n = 0; n < 3; n += 1) { r.hours(1); await r.tick(); }
    const p1 = (await r.state())!.pieces[0]!;
    expect(why.join(" ")).toContain("permit number");
    expect(p1.status).toBe("waiting");
    expect(p1.caption.en).toContain("MOH-48213");
    expect(await captionFaults(p1)).toEqual([]);
  });

  it("sends an ad past its limit back to its writer", async () => {
    const r = rig({ regulated: true });
    const long = "Come and see us today. ".repeat(9).trim().slice(0, 190);
    const notes: string[] = [];
    r.ports.law = { road: async () => "", read: async (q) =>
      q.platform === "meta" && !q.words.join(" ").includes("MOH-48213")
        ? NEED : FINE };
    r.ports.preview.rewrite = async (_c, _o, old, note) => {
      notes.push(note);
      return { ...old, text: { en: "Come and see us.",
        ar: "زورونا" } };
    };
    await r.pay();
    r.st.linked = [own("meta"), own("tiktok")];
    await r.tick(START);
    r.act({ kind: "edit", creative: "cr-meta", en: long,
      ar: "زورونا اليوم", at: START });
    r.act({ kind: "approve-creative", creative: "cr-meta" });
    r.act({ kind: "approve-creative", creative: "cr-tiktok" });
    await r.tick(at(1));
    r.act({ kind: "permit-number", need: "medical-ad-permit",
      number: "MOH-48213", at: at(2) });
    for (let h = 2; h < 5; h += 1) await r.tick(at(h));
    expect(notes.join(" ")).toContain("permit number");
    r.act({ kind: "approve-creative", creative: "cr-meta" });
    await r.tick(at(5));
    const s = await r.records.get<any>("ads-order", `${C}/${ORDER}`);
    expect(s.creatives["cr-meta"].creative.text.en)
      .toContain("MOH-48213");
    expect(r.log).toContain("build:meta");
  });
});

async function asked() {
  const s = stub({}, { regulated: true });
  s.ports.law = { road: async () => "", read: async (q) =>
    q.words.join(" ").includes("p1")
      && !/MOH-\d/.test(q.words.join(" ")) ? NEED : FINE };
  const r = socialRig(s);
  await r.tick();
  const say = (text: string) => permitSaid(r.rec, "demo-bakery", text,
    r.now());
  const run = async () => { r.hours(1); await r.tick(); };
  return { r, say, run };
}

describe("a number typed in the chat", () => {
  it("is not filed while the chat asks something else", async () => {
    const { r, say } = await asked();
    expect(await permitSaid(r.rec, "demo-bakery", "5000", r.now(), true))
      .toBeNull();
    expect(await say("permit MOH-48213")).toBe("filed");
  });

  it("is told back in words, and can be corrected", async () => {
    const { r, say, run } = await asked();
    expect(await say("MOH-48213")).toBe("filed");
    await run();
    const told = (await queuedMessages(r.rec, "demo-bakery"))
      .filter((m) => m.key.includes("permit-filed"));
    expect(told.map((m) => m.en).join()).toContain("MOH-48213");
    r.hours(1);
    expect(await say("MOH-48231")).toBeNull();
    expect(await say("permit MOH-48231")).toBe("filed");
    await run();
    const p1 = (await r.state())!.pieces[0]!;
    expect(p1.caption.en).toContain("MOH-48231");
    expect(p1.caption.en).not.toContain("MOH-48213");
  });
});
