// SOC-03: the social order's briefing chat. The agent asks about the
// client's own photos, music, voiceover and what the list does not
// cover; a fixed list or a dialect we cannot make is refused; the
// answers land in the `answers` of the social form record. Three
// realistic clients run the real chat with recorded agent answers
// (LEDGER 4sm); GU_BRIEF_CHAT_TRANSCRIPT=<file> files the transcript.
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  marketingIntakeChat, type MarketingIntakeAgentInput,
  type MarketingIntakeAgentTurn,
} from "../../../src/marketing";
import {
  marketingSocialMenuFault, marketingSocialOpen, marketingSocialTake,
  type MarketingSocialAnswers, type MarketingSocialPort,
  type MarketingSocialTurn,
} from "../../../src/marketing/services/intake-chat-social";
import { t9Rig } from "./t9-kit";
import {
  allOf, opening, scripted, STORY, type Script, heldReviewer,
} from "./intake-chat-kit";

const CLIENT = "demo-bakery";
const REF = `${CLIENT}/organic-social`;
const OPEN = { client: CLIENT, order: "o-1",
  service: "organic-social" as const };
type Turn = MarketingIntakeAgentTurn & { social?: MarketingSocialTurn };
const FLOOR = allOf("organic-social", [
  { field: "contact", value: "Mariam, 0501234567" },
  { field: "offer", value: "Custom cakes for families in Dubai" },
  { field: "goal", value: "More cake orders from Instagram" },
  { field: "audience", value: "Families and offices in Dubai" },
  { field: "whyUs", value: "Baked the same morning, own kitchen" },
  { field: "feel", value: "warm, friendly, a little playful" },
  { field: "channels", value: "Instagram @demobakery" },
  { field: "cadence", value: "Four a week" },
  { field: "language", value: "English and Arabic" },
  { field: "community", value: "Mariam answers, 9 to 9" },
  { field: "access", value: "Admin login held, partner access agreed" },
  { field: "approvals", value: "Mariam approves within a day" },
  { field: "launch", value: "Sunday 3 January" },
  { field: "licence", value: "DED trade licence 100200, shown as given" }]);
const LIST = ["4 posts a week", "stories for every piece"];
const FIN: Turn = { say: `We deliver: ${LIST.join(", ")}. Shall I send?`,
  floor: FLOOR, brief: [{ heading: "The business",
    text: "A home bakery in Dubai." }], deliverables: LIST,
  benchmarks: [{ handle: "@flourandfig", platform: "instagram",
    like: "warm close photos" }],
  assets: { copy: false, photos: true, logo: true }, ready: true };
const LIKE = "I like @flourandfig.";

function formPort() {
  let held: MarketingSocialAnswers | undefined;
  const port: MarketingSocialPort = { read: async () => held,
    write: async (_c, _o, a) => { held = a; return { ok: true }; } };
  return { port, get: () => held };
}

async function rig(steps: Script[]) {
  const r = await t9Rig({});
  const s = scripted(...steps);
  const form = formPort();
  const base = marketingIntakeChat({ ports: r.ports,
    agent: opening(s.agent),
    reviewer: heldReviewer, social: form.port });
  const chat = { ...base, reply: (w: string) =>
    base.reply(REF, `${w} ${LIKE} ${STORY}`) };
  return { chat, form, seen: s.seen, base };
}
const at = (seen: MarketingIntakeAgentInput[], n: number) => seen[n]!;
const transcript: string[] = [];
const log = (who: string, text: string) => transcript.push(`${who}: ${text}`);

describe("the social answers", () => {
  it("find what is open, and take patches", () => {
    expect(marketingSocialOpen({}).length).toBe(4);
    const r = marketingSocialTake({}, { material: ["shop photos"],
      music: "calm", voiceover: "none", nothingElse: true });
    expect(r.ok && marketingSocialOpen(r.answers)).toEqual([]);
    expect(r.ok && r.answers.notes).toMatch(/Voiceover: none/);
  });

  it("takes the client's own music words, refuses a bare other", () => {
    const ok = marketingSocialTake({}, { music: { other: "oud only" } });
    expect(ok.ok && ok.answers.music).toEqual({ other: "oud only" });
    expect(marketingSocialTake({}, { music: { other: " " } }).ok)
      .toBe(false);
  });

  it("refuses a fixed list and lets an open one through", () => {
    expect(marketingSocialMenuFault("Pick one of: none, calm, lyrics."))
      .toMatch(/fixed list/);
    expect(marketingSocialMenuFault("Pick one of: none, calm, or tell me "
      + "something else.")).toBeNull();
  });

  it("makes only Modern Standard Arabic or English voices", () => {
    const bad = marketingSocialTake({}, { voiceover: { voice: "female",
      language: "Arabic", dialect: "Egyptian" } });
    expect(!bad.ok && bad.problems.join()).toMatch(/Modern Standard/);
    const ok = marketingSocialTake({}, { voiceover: { voice: "male",
      language: "Arabic", dialect: "fusha" } });
    expect(ok.ok && ok.answers.voiceover?.dialect)
      .toBe("Modern Standard Arabic");
  });

  it("never makes an Emirati voice, even when the client names it", () => {
    for (const [language, dialect] of [["Arabic", "khaleeji"],
      ["Arabic", "Emirati"], ["Emirati Arabic", ""]]) {
      const r = marketingSocialTake({}, { voiceover: { voice: "male",
        language, dialect } });
      expect(!r.ok && r.problems.join(), `${language} ${dialect}`)
        .toMatch(/no generated voice speaks Emirati dialect/);
    }
  });
});

describe("the social chat", () => {
  it("is off without the form record: the host wiring passes it",
    async () => {
      const r = await t9Rig({});
      const chat = marketingIntakeChat({ ports: r.ports,
        agent: async () => ({ say: "hi" }), reviewer: heldReviewer });
      expect((await chat.start(OPEN)).ok).toBe(true);
    });

  it("client 1, a family bakery: photos, calm music, Arabic voice",
    async () => {
      const x = await rig([() => ({ say: "What do you do?" }),
        () => ({ say: "Do you have your own photos, music or a voice?" }),
        () => ({ say: "Anything else I should know?", social: {
          material: ["shop photos", "cake close-ups"], music: "calm",
          voiceover: { voice: "female", language: "Arabic",
            dialect: "Modern Standard Arabic" } } }),
        () => ({ ...FIN, social: { nothingElse: true } })]);
      log("agent", "What do you do?");
      await x.base.start(OPEN);
      for (const w of ["We bake cakes.", "Our own photos, calm music, an "
        + "Arabic woman's voice.", "Nothing else."]) {
        log("client", w);
        const r = await x.chat.reply(w);
        log("agent", r.ok ? r.state.turns.at(-1)!.text
          : `${r.code} ${r.message}`);
        expect(r.ok, r.ok ? "" : r.message).toBe(true);
      }
      expect(x.form.get()).toMatchObject({ music: "calm", voiceover: {
        voice: "female", dialect: "Modern Standard Arabic" } });
      expect(x.form.get()?.material).toEqual(["shop photos",
        "cake close-ups"]);
      expect(at(x.seen, 1).social?.open.length).toBe(4);
      log("record", JSON.stringify(x.form.get()));
    });

  it("client 2, a religious client: no music, no voice, a belief noted",
    async () => {
      const x = await rig([() => ({ say: "What do you do?" }),
        () => ({ say: "Music or voiceover?", social: { material: [],
          music: "none", voiceover: "none", notes: "The client asks for "
          + "no music at all and no images of people, for religious "
          + "reasons." } }),
        () => ({ ...FIN })]);
      await x.base.start(OPEN);
      log("client", "We run a prayer-mat shop. No music, please, and no "
        + "faces: it is a matter of faith.");
      const r = await x.chat.reply("We run a prayer-mat shop. No music, "
        + "please, and no faces: it is a matter of faith.");
      expect(r.ok, r.ok ? "" : r.message).toBe(true);
      const f = await x.chat.reply("That is all.");
      log("agent", f.ok ? f.state.turns.at(-1)!.text : f.message);
      expect(f.ok && f.state.ready).toBe(true);
      expect(x.form.get()?.music).toBe("none");
      expect(x.form.get()?.notes).toMatch(/Voiceover: none[\s\S]*religious/);
      expect(marketingSocialOpen(x.form.get()!)).toEqual([]);
      log("record", JSON.stringify(x.form.get()));
    });

  it("client 3, no budget for reels; a fixed list and an Egyptian "
    + "voice are refused, then the client's own words are kept",
  async () => {
    const x = await rig([() => ({ say: "What do you do?" }),
      () => ({ say: "Music? Choose one of: none, calm, no lyrics." }),
      () => ({ say: "Music? None, calm, or tell me your own idea.",
        social: { voiceover: { voice: "male", language: "Arabic",
          dialect: "Egyptian" } } }),
      () => ({ say: "Shall the voice be in Modern Standard Arabic?",
        social: { material: ["phone photos"], music: { other:
          "oud and light percussion" }, voiceover: { voice: "male",
          language: "Arabic", dialect: "Modern Standard Arabic" },
        notes: "No budget for reels: still photos and stories only." } }),
      () => ({ ...FIN })]);
    await x.base.start(OPEN);
    const w = "We are a small tailor. We cannot afford reels.";
    log("client", w);
    const r = await x.chat.reply(w);
    expect(r.ok, r.ok ? "" : r.message).toBe(true);
    expect(at(x.seen, 2).notice).toMatch(/fixed list/);
    expect(at(x.seen, 3).notice).toMatch(/Modern Standard Arabic, English/);
    log("agent", r.ok ? r.state.turns.at(-1)!.text : r.message);
    log("client", "Fine, fusha and oud music.");
    const f = await x.chat.reply("Fine, fusha and oud music.");
    log("agent", f.ok ? f.state.turns.at(-1)!.text : f.message);
    expect(f.ok && f.state.ready).toBe(true);
    expect(x.form.get()?.music).toEqual({ other:
      "oud and light percussion" });
    expect(x.form.get()?.voiceover?.dialect).toBe(
      "Modern Standard Arabic");
    expect(x.form.get()?.notes).toMatch(/No budget for reels/);
    log("record", JSON.stringify(x.form.get()));
  });

  it("is not ready, nor confirmable, while a topic is open", async () => {
    const x = await rig([() => ({ say: "What do you do?" }),
      () => ({ ...FIN, social: { music: "calm" } }),
      () => ({ ...FIN, social: { material: [], voiceover: "none",
        nothingElse: true } })]);
    await x.base.start(OPEN);
    await x.chat.reply("We bake.");
    expect(at(x.seen, 2).notice).toMatch(/not ready: still to ask/);
    expect((await x.base.state(REF)).ok).toBe(true);
    const c = await x.base.confirm(REF, "yes");
    expect(c.ok).toBe(false);
  });
});

it("files the transcript when asked", () => {
  const f = process.env["GU_BRIEF_CHAT_TRANSCRIPT"];
  if (f) writeFileSync(f, transcript.join("\n") + "\n");
  // The three clients above each file what was said and what was kept.
  expect(transcript.filter((l) => l.startsWith("record: ")))
    .toHaveLength(3);
});
