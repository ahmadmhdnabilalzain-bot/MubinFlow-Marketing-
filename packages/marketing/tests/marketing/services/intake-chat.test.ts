// The intake chat (LEDGER 4lm steps 1 to 3, 4lc): the gates are held
// by the code whatever the agent says, the site's findings are put and
// answered before the hand-over, and the signed intake is the client
// brief with the website study attached.
import { describe, expect, it } from "vitest";
import { MarketingSignedIntake } from "@payroll/contract";
import {
  marketingIntakeAgent, marketingIntakeParse,
} from "../../../src/marketing";
import { CLIENT, PLAIN, SITE, chatRig } from "./intake-chat-kit";

const OPEN = { client: CLIENT, order: "o-1", service: "website" as const };
const ask = (say: string) => () => ({ say });

describe("one question at a time", () => {
  it("refuses a turn with two questions, then takes a good one",
    async () => {
      const { chat, seen } = await chatRig([
        ask("What is your name? And your goal?"), ask("What is your name?")]);
      const s = await chat.start(OPEN);
      expect(s.ok && s.say).toBe("What is your name?");
      expect(seen[1]!.notice).toMatch(/2 questions/);
    });
  it("gives up after its tries and keeps why", async () => {
    const { chat } = await chatRig([ask("A? B?")]);
    const s = await chat.start(OPEN);
    expect(s).toMatchObject({ ok: false, code: "agent-refused" });
  });
});

describe("the hand-over gate", () => {
  it("refuses ready while a required field is empty", async () => {
    const { chat, seen } = await chatRig([
      ask("What is your business?"),
      () => ({ say: "Done. Confirm?", ready: true,
        record: [{ field: "business", value: "Dune Bakery" }] }),
      () => ({ say: "Your audience?" })]);
    await chat.start(OPEN);
    const r = await chat.reply(CLIENT, "Dune Bakery");
    expect(r.ok && r.state.ready).toBe(false);
    expect(seen[2]!.notice).toMatch(/not ready: required fields empty/);
    expect((await chat.confirm(CLIENT))).toMatchObject({ ok: false,
      code: "not-ready" });
    expect((await chat.handOver(CLIENT))).toMatchObject({ ok: false,
      code: "not-ready" });
  });
  it("records nothing before the client has spoken", async () => {
    const { chat, seen } = await chatRig([
      () => ({ say: "Hi?", record: [{ field: "business", value: "X" }] }),
      ask("Hi?")]);
    const s = await chat.start(OPEN);
    expect(s.ok && s.state.answers).toEqual({});
    expect(seen[1]!.notice).toMatch(/before the client speaks/);
  });
  it("refuses a value a field does not allow and unknown fields",
    async () => {
      const { chat, seen } = await chatRig([
        ask("Which languages?"),
        () => ({ say: "Which?", record: [
          { field: "languages", value: "french" },
          { field: "favourite-colour", value: "blue" }] }),
        ask("Which languages, en, ar or both?")]);
      await chat.start(OPEN);
      await chat.reply(CLIENT, "French");
      expect(seen[2]!.notice).toMatch(/languages.*en, ar, en\+ar/);
      expect(seen[2]!.notice).toMatch(/not a field/);
    });
});

describe("a client with no website", () => {
  const none = [...PLAIN, { field: "existing-site", value: "none" },
    { field: "legal-pages", value: "no special need" }];
  it("needs no text plan, takes the legal default and signs", async () => {
    const { chat, r } = await chatRig([ask("Business?"),
      () => ({ say: "All set, confirm?", record: [...none].map((x) => (
        x.value === "no special need" ? { ...x, value: "no-special-need" }
          : x)), ready: true })], { site: false });
    await chat.start(OPEN);
    const x = await chat.reply(CLIENT, "everything");
    expect(x.ok && x.state.ready).toBe(true);
    expect((await chat.confirm(CLIENT)).ok).toBe(true);
    const h = await chat.handOver(CLIENT);
    if (!h.ok) throw new Error(h.message);
    expect(MarketingSignedIntake.parse(h.signed)).toBeTruthy();
    expect(h.signed.legal).toMatchObject({ drafter: "agency-standard",
      pages: ["privacy", "terms", "cookies"] });
    expect(h.signed.brief["legal-pages"]).toMatchObject({
      value: "agency-standard", source: "default" });
    expect(h.signed.websiteStudy).toBeNull();
    expect(h.signed.requiredFields).not.toContain("text-plan");
    const sv = await r.ports.store.get(CLIENT, "site-survey", CLIENT);
    expect(sv.ok).toBe(false);
  });
});
const GIVE = [...PLAIN, { field: "existing-site", value: SITE },
  { field: "legal-pages", value: "no-special-need" }];

describe("a client with a website", () => {
  it("runs the survey, holds the hand-over until every finding is put "
    + "and answered, and attaches the study", async () => {
    const { chat, seen, r } = await chatRig([
      ask("Do you have a website?"),
      () => ({ say: "Great.", record: GIVE }),
      (i) => ({ say: "Keep or replace the text?",
        put: i.openFindings.map((f) => f.id) }),
      () => ({ say: "Confirm?", ready: true }),
      (i) => ({ say: "Confirm everything?", ready: true,
        record: [{ field: "text-plan", value: "keep" }],
        resolve: i.openFindings.map((f) => ({ finding: f.id,
          note: "client answered" })) }),
    ]);
    await chat.start(OPEN);
    const a = await chat.reply(CLIENT, "yes, " + SITE);
    if (!a.ok) throw new Error(a.message);
    expect(a.state.study?.read).toBe(true);
    expect((await r.ports.store.get(CLIENT, "site-survey", CLIENT)).ok)
      .toBe(true);
    const ids = seen.at(-1)!.openFindings.map((f) => f.id);
    expect(ids).toEqual(expect.arrayContaining(["text-plan",
      "legal-pages", "languages"]));
    const b = await chat.reply(CLIENT, "keep the text, the rest is fine");
    if (!b.ok) throw new Error(b.message);
    expect(seen[4]!.notice).toMatch(/not ready: findings of the site/);
    expect(b.state.ready).toBe(true);
    expect((await chat.confirm(CLIENT)).ok).toBe(true);
    const h = await chat.handOver(CLIENT);
    if (!h.ok) throw new Error(h.message);
    expect(h.signed.websiteStudy).toMatchObject({ read: true,
      address: SITE, pages: 30 });
    expect(h.signed.brief["text-plan"]!.value).toBe("keep");
    expect(h.signed.requiredFields).toContain("text-plan");
  });
  it("refuses a finding resolved before it was put to the client",
    async () => {
      const { chat, seen } = await chatRig([
        ask("Site?"), () => ({ say: "ok", record: GIVE }),
        () => ({ say: "Fine.", resolve: [{ finding: "text-plan",
          note: "assumed" }] }),
        (i) => ({ say: "Keep or replace?", put: [i.openFindings[0]!.id] })]);
      await chat.start(OPEN);
      await chat.reply(CLIENT, SITE);
      expect(seen.at(-1)!.notice).toMatch(/was not put to the client/);
    });
  it("says so plainly when the site cannot be read", async () => {
    const { chat } = await chatRig([ask("Site?"),
      () => ({ say: "ok", record: [{ field: "existing-site",
        value: "https://no-such-site.example/" }] }), ask("Text plan?")]);
    await chat.start(OPEN);
    const a = await chat.reply(CLIENT, "https://no-such-site.example/");
    expect(a.ok && a.state.study).toMatchObject({ read: false });
  });
});

describe("the confirmation and the agent's prompt", () => {
  const all = [...PLAIN, { field: "existing-site", value: "none" },
    { field: "legal-pages", value: "client-supplies" }];
  it("signs nothing before the client confirms, and closes after",
    async () => {
      const { chat } = await chatRig([ask("Business?"),
        () => ({ say: "Confirm?", record: all, ready: true }),
        ask("Anything to change?")], { site: false });
      await chat.start(OPEN);
      await chat.reply(CLIENT, "all of it");
      expect((await chat.handOver(CLIENT)).ok).toBe(false);
      await chat.confirm(CLIENT);
      expect(await chat.reply(CLIENT, "wait")).toMatchObject({ ok: false,
        code: "closed" });
      const h = await chat.handOver(CLIENT);
      expect(h.ok && h.signed.legal).toMatchObject({
        drafter: "client-supplies", pages: [] });
      expect(h.ok && h.signed.legal.note).toMatch(/not legal advice/);
    });
  it("an agent over a model sends the rules and reads its JSON",
    async () => {
      const sent: string[] = [];
      const agent = marketingIntakeAgent(async (sys, user) => {
        sent.push(sys, user);
        return 'Sure. {"say":"Your business name?","ready":false}';
      });
      const r = await chatRig([ask("x")], { site: false });
      const st = (await r.chat.start(OPEN));
      if (!st.ok) throw new Error(st.message);
      const t = await agent({ state: st.state, required: [],
        openFindings: [] });
      expect(t).toEqual({ say: "Your business name?", ready: false });
      expect(sent[0]).toMatch(/ONE question at a time/);
      expect(sent[0]).toMatch(/UAE only/);
      expect(() => marketingIntakeParse("no json")).toThrow(/no JSON/);
    });
});
