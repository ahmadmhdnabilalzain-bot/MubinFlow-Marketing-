// The page's acts of the intake chat (LEDGER 4lm, 4lq): through the
// same functions the page's actions call, the chat cannot be
// confirmed or handed over without the reviewer's recorded yes,
// whatever the agent says; a host with no agent or no reviewer refuses
// loudly; a full chat ends in the signed intake.
import { describe, expect, it } from "vitest";
import {
  marketingMemoryHost, type MarketingIntakeAgent,
  type MarketingIntakeReviewer,
} from "@payroll/marketing/marketing";
import {
  chatAct, chatView, noChatAgent, noChatReviewer,
} from "../src/server/chat-run";
import { ASKED, DIFFERENCE, POSITIONING } from "./positioning-fixture";
import { allOf }
  from "../../../packages/marketing/tests/marketing/services/intake-chat-kit";

const C = "demo-bakery";
// the made-up client answers the whole website list
const FLOOR = allOf("website", ["contact", "site", "offer", "action", "whyUs",
  "feel", "pages", "tools", "language", "domain", "launch", "enquiries",
  "licence"].map((field) => ({ field,
  value: field === "site" ? "none" : `answer for ${field}` }))
  .concat(ASKED));
const LIST = ["1 landing page", "WhatsApp link"];
// what the real agent works out and sends (LEDGER 5bw)
const NEEDS = [{ id: "offer", what: "What is sold", step: "concept",
  why: "the page says it", without: "it is guessed", must: true,
  way: "known", status: "met" }];
const GUARD = { positioning: POSITIONING,
  needs: NEEDS, sector: { words: "A home bakery",
  id: "food-drink" },
  benchmarks: [{ url: "https://example.com/", like: "calm" }],
  assets: { copy: true, photos: false, logo: false }, deliverables: LIST };
const READ = `${DIFFERENCE}. We deliver: ${LIST.join(", ")}.`;
const BRAND = { kind: "none" };
const BRIEF = [{ heading: "Business", text: "A home bakery in Dubai." }];

const agentOf = (...turns: Awaited<ReturnType<MarketingIntakeAgent>>[]) => {
  let n = 0;
  const agent: MarketingIntakeAgent = async () =>
    turns[Math.min(n++, turns.length - 1)]!;
  return agent;
};
const says = (enough: boolean): MarketingIntakeReviewer => async () =>
  ({ enough, gaps: enough ? [] : ["no photos"] });
const world = () => marketingMemoryHost({ start: "2026-12-16T09:00:00.000Z" })
  .ports;
const act = (p: ReturnType<typeof world>, who: Parameters<typeof chatAct>[1],
  a: Parameters<typeof chatAct>[2]) => chatAct(p, who, a);

describe("the chat page's hand-over gate", () => {
  it("cannot be confirmed or handed over while the reviewer says no",
    async () => {
      const ports = world();
      const who = { reviewer: says(false), agent: agentOf(
        { say: "Tell me about it." }, { say: `Done? ${READ}`, ready: true,
          floor: FLOOR, brief: BRIEF, brandSource: BRAND, ...GUARD },
        { say: "Do you have photos?" }) };
      await act(ports, who, { kind: "start", client: C, order: "o-1" });
      await act(ports, who, { kind: "reply", client: C,
        text: "all, I like example.com" });
      const v = await chatView(ports, C);
      expect(v).toMatchObject({ status: "open", ready: false });
      expect(await act(ports, who, { kind: "confirm", client: C,
        text: "Confirmed" })).toMatchObject({ ok: false,
        code: "not-ready" });
      expect(await act(ports, who, { kind: "hand-over", client: C }))
        .toMatchObject({ ok: false, code: "not-ready" });
    });
  it("hands over a chat the reviewer passed and the client confirmed",
    async () => {
      const ports = world();
      const who = { reviewer: says(true), agent: agentOf(
        { say: "Tell me about it." }, { say: `Send this? ${READ}`,
          ready: true, floor: FLOOR, brief: BRIEF, brandSource: BRAND,
          ...GUARD }) };
      await act(ports, who, { kind: "start", client: C, order: "o-1" });
      await act(ports, who, { kind: "reply", client: C,
        text: "all, I like example.com" });
      expect((await chatView(ports, C))?.ready).toBe(true);
      expect((await act(ports, who, { kind: "hand-over", client: C })).ok)
        .toBe(false);
      expect((await act(ports, who, { kind: "confirm", client: C,
        text: "Confirmed" })).ok)
        .toBe(true);
      expect((await act(ports, who, { kind: "hand-over", client: C })).ok)
        .toBe(true);
      expect((await chatView(ports, C))?.status).toBe("handed-over");
    });
  it("does not reopen while an open payment page cannot be closed",
    async () => {
      const ports = world();
      const asked: string[] = [];
      const who = { reviewer: says(true), agent: agentOf(
        { say: "Tell me about it." }, { say: `Send this? ${READ}`,
          ready: true, floor: FLOOR, brief: BRIEF, brandSource: BRAND,
          ...GUARD }),
      closePages: async (c: string, s: string) => {
        asked.push(`${c} ${s}`);
        return false;
      } };
      await act(ports, who, { kind: "start", client: C, order: "o-1" });
      await act(ports, who, { kind: "reply", client: C,
        text: "all, I like example.com" });
      await act(ports, who, { kind: "confirm", client: C,
        text: "Confirmed" });
      expect(await act(ports, who, { kind: "reopen", client: C,
        text: "change the date" })).toMatchObject({ ok: false,
        code: "payment-page-open" });
      expect((await chatView(ports, C))?.status).toBe("confirmed");
      expect(asked).toEqual([`${C} website`]);
    });
  it("reopens a handed-over chat; it needs the word again", async () => {
    const ports = world();
    const send = { say: `Send this? ${READ}`, ready: true, floor: FLOOR,
      brief: BRIEF, brandSource: BRAND, ...GUARD };
    const who = { reviewer: says(true), agent: agentOf(
      { say: "Tell me about it." }, send) };
    expect(await act(ports, who, { kind: "reopen", client: C,
      text: "x" })).toMatchObject({ ok: false, code: "no-chat" });
    await act(ports, who, { kind: "start", client: C, order: "o-1" });
    await act(ports, who, { kind: "reply", client: C,
      text: "all, I like example.com" });
    expect(await act(ports, who, { kind: "reopen", client: C,
      text: "x" })).toMatchObject({ ok: false, code: "not-confirmed" });
    await act(ports, who, { kind: "confirm", client: C, text: "Confirmed" });
    await act(ports, who, { kind: "hand-over", client: C });
    expect((await act(ports, who, { kind: "reopen", client: C,
      text: "add horizonx.so" })).ok).toBe(true);
    expect((await chatView(ports, C))?.status).toBe("open");
    expect(await act(ports, who, { kind: "hand-over", client: C }))
      .toMatchObject({ ok: false, code: "not-ready" });
  });
  it("says plainly when the host has no agent or no reviewer",
    async () => {
      const a = await act(world(), { agent: noChatAgent,
        reviewer: noChatReviewer }, { kind: "start", client: C,
        order: "o-1" });
      expect(a).toMatchObject({ ok: false, code: "agent-refused" });
      expect(a.message).toMatch(/not connected/);
      const ports = world();
      const who = { agent: agentOf({ say: "Hi" }, { say: `Ready ${READ}`,
        ready: true, floor: FLOOR, brief: BRIEF, brandSource: BRAND,
        ...GUARD }),
      reviewer: noChatReviewer };
      await act(ports, who, { kind: "start", client: C, order: "o-1" });
      const r = await act(ports, who, { kind: "reply", client: C,
        text: "all, I like example.com" });
      expect(r.message).toMatch(/reviewer failed.*not connected/);
    });
});
