// The examples line on all five services, through the app's own chat
// acts (LEDGER 5dv): it is asked, it is never a must, a name is enough,
// an address is not recorded unopened, and what was said is the block
// makers and judges are given. The agent here is scripted: what a real
// one says is not proven by this.
import { describe, expect, it } from "vitest";
import { MARKETING_SIGNUP_SERVICES } from "@payroll/contract";
import {
  marketingExamplesOf, marketingMemoryHost,
  type MarketingIntakeAgent, type MarketingIntakeAgentInput,
} from "@payroll/marketing/marketing";
import { chatAct, chatView } from "../src/server/chat-run";
import { chatStandIn } from "../src/server/chat-standin";

const C = "demo-bakery";
const WORDS = "We bake fresh cakes and bread every morning in Dubai for "
  + "families nearby who want something made the same day, and we take "
  + "their orders over the telephone or in the shop.";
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
  return { who: { agent, reviewer: s.reviewer }, seen };
}

async function talk(service: string, words: string, p:
  ReturnType<typeof people>) {
  const ports = marketingMemoryHost({
    start: "2026-12-16T09:00:00.000Z" }).ports;
  const at = { client: C, service };
  await chatAct(ports, p.who, { kind: "start", order: "o-1", ...at });
  await chatAct(ports, p.who, { kind: "reply", ...at, text: words });
  const confirmed = await chatAct(ports, p.who, { kind: "confirm", ...at,
    text: "Confirmed" });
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
      const r = await talk(service, `${WORDS} None.`, people([], "none"));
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
