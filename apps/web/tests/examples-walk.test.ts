// The examples line on all five services, through the app's own chat
// acts (LEDGER 5dv): it is asked, it is never a must, a name is enough,
// an address is not recorded unopened, and what was said is the block
// makers and judges are given. The agent here is scripted: what a real
// one says is not proven by this.
import { describe, expect, it } from "vitest";
import { MARKETING_SIGNUP_SERVICES } from "@payroll/contract";
import {
  marketingExamplesOf, marketingMemoryHost, MARKETING_NO_LIST_SHOWN,
  type MarketingIntakeAgent, type MarketingIntakeAgentInput,
} from "@payroll/marketing/marketing";
import { logoColours } from "@payroll/marketing-intake-reader/colours";
import { chatAct, chatView } from "../src/server/chat-run";
import { chatStandIn } from "../src/server/chat-standin";
import { logoFile } from
  "../../../packages/marketing/tests/marketing/services/true-answers";
import { STORY } from
  "../../../packages/marketing/tests/marketing/services/intake-chat-kit";

const C = "demo-bakery";
// the whole story, a typed address and a yes to each consent asked
const WORDS = `${STORY} Yes to all of these. https://example.com/`;
type Example = Record<string, string>;
type Turn = Awaited<ReturnType<MarketingIntakeAgent>>;

/** The stand-in people, the examples of each turn set by the test. */
function people(examples: Example[], references?: string) {
  const s = chatStandIn({ MARKETING_CHAT_STANDIN: "1",
    MARKETING_DEV_SIGNIN: "1" })!;
  const seen: MarketingIntakeAgentInput[] = [];
  const agent: MarketingIntakeAgent = async (i) => {
    seen.push(i);
    const { browse: _b, ...unbrowsed } = i;
    const t = await s.agent(unbrowsed) as Turn & {
      floor?: { field: string; value: string }[] };
    if (!t.floor) return t;
    return { ...t, benchmarks: examples, floor: t.floor.map((f) =>
      references && f.field === "references"
        ? { ...f, value: references } : f) } as unknown as Turn;
  };
  // a logo's colours are read by code, as in the app
  return { who: { agent, reviewer: s.reviewer, colours: logoColours },
    seen };
}

/** One question a turn: yes to each consent as it is asked. */
async function yesToTheRest(ports: Parameters<typeof chatAct>[0],
  who: Parameters<typeof chatAct>[1],
  at: { client: string; service: string }) {
  for (let n = 0; n < 4; n += 1) {
    if ((await chatView(ports, C, at.service as never))?.ready) return;
    await chatAct(ports, who, { kind: "reply", ...at,
      text: "Yes." } as never);
  }
}

/** Their first message, with their logo where they have one. */
const sent = (service: string) => service === "logo-identity"
  ? { kind: "reply" as const }
  : { kind: "upload" as const, files: [logoFile()] };

async function talk(service: string, words: string, p:
  ReturnType<typeof people>) {
  const ports = marketingMemoryHost({
    start: "2026-12-16T09:00:00.000Z" }).ports;
  const at = { client: C, service };
  await chatAct(ports, p.who, { kind: "start", order: "o-1", ...at });
  await chatAct(ports, p.who, { ...at, text: words, ...sent(service) });
  await yesToTheRest(ports, p.who, at);
  const confirmed = await chatAct(ports, p.who, { kind: "confirm", ...at,
    text: "Confirmed", shown: MARKETING_NO_LIST_SHOWN });
  return { ports, confirmed, view: await chatView(ports, C, service),
    block: await marketingExamplesOf(ports.store, C, { order: "o-1" }) };
}

describe.each(MARKETING_SIGNUP_SERVICES)("%s: the examples line",
  (service) => {
    it("is asked, and a name alone is enough and is passed on",
      async () => {
        const p = people([{ named: "Atlas Jewellers",
          like: "the slow pictures" }]);
        const r = await talk(service,
          `${WORDS} I like Atlas Jewellers, the slow pictures.`, p);
        expect(p.seen[0]!.floorMissing).toContain("references");
        expect(r.confirmed).toMatchObject({ ok: true });
        expect(r.block).toMatch(/Atlas Jewellers.*the slow pictures/);
        expect(r.block).toMatch(/If you make[\s\S]*If you judge/);
      });
    it("is never a must: none goes through, and is said", async () => {
      // no "None." typed: that word would leave a consent unclear
      const r = await talk(service, WORDS, people([], "none"));
      expect(r.confirmed).toMatchObject({ ok: true });
      expect(r.block).toMatch(/named no example/);
    });
    it("does not take an address nobody opened", async () => {
      const p = people([{ url: "https://atlas.example/",
        like: "the slow pictures" }]);
      const r = await talk(service,
        `${WORDS} I like atlas.example, the slow pictures.`, p);
      expect(p.seen.map((i) => i.notice ?? "").join("\n"))
        .toContain("open https://atlas.example/ before you record it");
      expect(r.confirmed).toMatchObject({ ok: false });
      expect(r.block).not.toContain("atlas.example");
    });
  });

/** The stand-in's full brief, with no `references` answer of its own. */
const brief = async (i: MarketingIntakeAgentInput) => {
  const { browse: _b, ...unbrowsed } = i;
  const t = await chatStandIn({ MARKETING_CHAT_STANDIN: "1",
    MARKETING_DEV_SIGNIN: "1" })!.agent(unbrowsed) as Turn & {
    floor?: { field: string; value: string }[] };
  const { benchmarks: _own, ...rest } = t;
  return { ...rest, floor: t.floor?.filter((f) => f.field
    !== "references") } as unknown as Turn;
};
/** A turn that also asks the consents, as the stand-in's greeting. */
const asksConsent = (say: string, more: object) =>
  async (i: MarketingIntakeAgentInput) => {
    const { browse: _b, ...unbrowsed } = i;
    const t = await chatStandIn({ MARKETING_CHAT_STANDIN: "1",
      MARKETING_DEV_SIGNIN: "1" })!.agent({ ...unbrowsed,
      state: { ...i.state, turns: [] } }) as Turn & { say: string };
    return { say: `${say} ${t.say}`, ...more } as Turn;
  };
const NAMES = "I like Atlas Jewellers, the slow pictures.";
const ATLAS = { named: "Atlas Jewellers", like: "the slow pictures" };

/** An agent that says each turn in order, and keeps what it was given. */
function scripted(...turns: ((i: MarketingIntakeAgentInput) =>
  Promise<Turn> | Turn)[]) {
  const seen: MarketingIntakeAgentInput[] = [];
  let n = 0;
  const reviewer = chatStandIn({ MARKETING_CHAT_STANDIN: "1",
    MARKETING_DEV_SIGNIN: "1" })!.reviewer;
  return { seen, who: { reviewer, colours: logoColours,
    agent: (async (i) => {
    seen.push(i);
    return turns[Math.min(n++, turns.length - 1)]!(i);
  }) as MarketingIntakeAgent } };
}
const says = (say: string, more: object = {}) => () =>
  ({ say, ...more }) as Turn;

describe.each(MARKETING_SIGNUP_SERVICES)("%s: an example already given",
  (service) => {
    const other = MARKETING_SIGNUP_SERVICES.find((s) => s !== service)!;
    const world = () => marketingMemoryHost({
      start: "2026-12-16T09:00:00.000Z" }).ports;

    it("named before it is asked: kept, and not asked again", async () => {
      const ports = world();
      const at = { client: C, service };
      const p = scripted(says("Tell me about your business."),
        asksConsent("Tell us more.", { benchmarks: [ATLAS] }), brief);
      await chatAct(ports, p.who, { kind: "start", order: "o-1", ...at });
      await chatAct(ports, p.who, { kind: "reply", ...at, text: NAMES });
      await chatAct(ports, p.who, { ...at, text: WORDS,
        ...sent(service) } as never);
      expect(p.seen[2]!.floorMissing).not.toContain("references");
      await yesToTheRest(ports, p.who, at);
      expect(await chatAct(ports, p.who, { kind: "confirm", ...at,
        text: "Confirmed", shown: MARKETING_NO_LIST_SHOWN }))
        .toMatchObject({ ok: true });
      expect(await marketingExamplesOf(ports.store, C, { order: "o-1" }))
        .toMatch(/Atlas Jewellers.*the slow pictures/);
    });

    it("given to another service: offered, never silently reused",
      async () => {
        const ports = world();
        const first = scripted(says("Tell me."),
          says("Noted.", { benchmarks: [ATLAS] }));
        const a = { client: C, service: other };
        await chatAct(ports, first.who, { kind: "start", order: "o-1",
          ...a });
        await chatAct(ports, first.who, { kind: "reply", ...a,
          text: NAMES });
        const b = { client: C, service };
        const p = scripted(says("Last time you named Atlas Jewellers. "
          + "Is it an example for this too?"),
        says("Noted.", { benchmarks: [ATLAS] }),
        says("Noted.", { benchmarks: [{ ...ATLAS,
          confirm: { confirmed: true, words: "yes, for this too" } }] }));
        await chatAct(ports, p.who, { kind: "start", order: "o-2", ...b });
        expect(p.seen[0]!.profile).toContain("Atlas Jewellers");
        expect(p.seen[0]!.profile).toContain("offer it");
        expect(p.seen[0]!.floorMissing).toContain("references");
        const block = () => marketingExamplesOf(ports.store, C,
          { order: "o-2" });
        await chatAct(ports, p.who, { kind: "reply", ...b,
          text: "Hello there." });
        expect(await block()).toMatch(/named no example/);
        await chatAct(ports, p.who, { kind: "reply", ...b,
          text: "yes, for this too" });
        expect(await block()).toMatch(/Atlas Jewellers/);
      });
  });
