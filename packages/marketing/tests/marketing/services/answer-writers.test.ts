// LEDGER 5dq: a client's yes is to their answers, so no road changes an
// answer of a confirmed chat and leaves the yes standing: it refuses,
// leaves the answers alone, or reopens. Every source file that writes an
// intake chat is named here; a new one fails until its road is added.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { MARKETING_INTAKE_SERVICES, marketingChatKey, marketingPeriodFrom,
  marketingPeriodKey, type MarketingIntakeService } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { marketingAskAnswer, marketingFormChanged, marketingListMissing,
  marketingLogoApproved } from "../../../src/marketing";
import { marketingAskRowKey }
  from "../../../src/marketing/services/asked-row";
import { marketingKeyedId }
  from "../../../src/marketing/services/common";
import { marketingRoadAgain }
  from "../../../src/marketing/services/intake-road-again";
import { chatRig, CLIENT } from "./intake-chat-kit";
import { giveList } from "./list-kit";

const AT = "2026-12-07T09:00:00.000Z";
const ORDER = "o-1";

async function confirmed(service: MarketingIntakeService) {
  const rig = await chatRig([() => ({ say: "Welcome back." })]);
  const s = rig.r.ports.store;
  await giveList(s, CLIENT, ORDER, service);
  const key = marketingChatKey(CLIENT, service);
  const read = async () => {
    const r = await s.get(CLIENT, "intake-chat", key);
    if (!r.ok) throw new Error(r.message);
    return r;
  };
  /** Writes over the record, as an earlier road may have left it. */
  const put = async (over: object) => {
    const had = await read();
    const w = await s.replace(CLIENT, "intake-chat",
      { ...had.record, ...over } as never, had.version);
    if (!w.ok) throw new Error(w.message);
  };
  const ref = service === "website" ? CLIENT : `${CLIENT}/${service}`;
  return { ...rig, s, ref, read, put, service };
}
type World = Awaited<ReturnType<typeof confirmed>>;

/** What the client said yes to. */
const answers = (r: Record<string, any>) => JSON.stringify([r["floor"],
  r["brief"], r["orderForm"], r["benchmarks"],
  r["deliverables"]?.list]);

/** The team's answer to the row an earlier road filed for a line. */
async function settled(w: World) {
  const { record } = await w.read();
  await w.put({ floor: { ...record.floor, licence:
    { value: "We have none.", at: AT, said: "0" } } });
  const id = marketingKeyedId("legal-lack", CLIENT, "licence");
  await w.s.create(CLIENT, "task", { id, client: CLIENT,
    agent: "account-manager", artifact: "escalation", step: "start",
    version: 1, key: marketingAskRowKey("legal", id), builtFrom: [],
    period: marketingPeriodKey(marketingPeriodFrom("2026-12-07", 30)!),
    state: "waiting-for-person", createdAt: AT,
    todo: `Legal must missing (order ${ORDER}): no licence.` });
  return async () => {
    await marketingAskAnswer(w.s, CLIENT, id, "settled: exempt");
    await marketingListMissing(w.s, CLIENT, w.service, ORDER);
    return w.chat.handOver(w.ref);
  };
}

type Road = (w: World) => unknown;
/** Each road that meets a confirmed chat; `true`: it must reopen. */
const ROADS: [string, boolean, Road][] = [
  // unpaid: their words and files are kept and the yes comes off (5dq)
  ["a message", true, (w) => w.chat.plain(w.ref, "Change my offer.")],
  ["an upload", true, (w) => w.chat.upload(w.ref,
    [{ name: "a.txt", bytes: new TextEncoder().encode("new offer") }])],
  ["a retried turn", false, (w) => w.chat.resume(w.ref)],
  ["a second yes", false, (w) => w.chat.approve(w.ref)],
  ["the same order started", false, (w) => w.chat.start({ client: CLIENT,
    order: ORDER, service: w.service })],
  ["the hand-over", false, (w) => w.chat.handOver(w.ref)],
  ["the same service ordered again", true, (w) => w.chat.start({
    client: CLIENT, order: "o-2", service: w.service })],
  ["the client's reopen", true, (w) => w.chat.reopen(w.ref, "new offer")],
];

const kept = async (w: World, road: () => Promise<unknown>,
  reopens: boolean) => {
  const before = (await w.read()).record;
  await road();
  const now = (await w.read()).record;
  if (reopens) {
    expect([now.confirmedAt, now.briefYes]).toEqual([undefined, undefined]);
  } else {
    expect(now.confirmedAt).toBe(before.confirmedAt);
    expect(now.briefYes).toEqual(before.briefYes);
    expect(answers(now)).toBe(answers(before));
  }
};

describe.each(MARKETING_INTAKE_SERVICES)("%s, confirmed", (service) => {
  it.each(ROADS)("%s", async (_name, reopens, road) => {
    const w = await confirmed(service);
    await kept(w, async () => road(w), reopens);
  });
  it("our logo approved", async () => {
    const w = await confirmed(service);
    const { logoFiles: _l, ...floor } = (await w.read()).record.floor;
    await w.put({ floor });
    await kept(w, () => marketingLogoApproved(w.s, CLIENT, AT), false);
  });
  it("the ads form saved again", async () => {
    const w = await confirmed(service);
    await kept(w, () => marketingFormChanged(w.s, { client: CLIENT,
      order: ORDER, at: AT, fields: { monthlyAdBudgetAed: 4000 } }),
    service === "paid-social");
  });
  it("a hand-over answered after a new order", async () => {
    const w = await confirmed(service);
    await w.put({ safeRoad: { reason: "lost", at: AT, turn: 0,
      told: true, passed: { en: "a", ar: "ب", lang: "en",
        by: "account-manager", hash: "a".repeat(64) },
      again: { order: "o-2", at: AT, words: [] } } });
    await kept(w, () => marketingRoadAgain({ store: w.s, now: () => AT },
      CLIENT, { failed: 0 }), true);
  });
  it("the team's \"settled\" on an earlier row", async () => {
    const w = await confirmed(service);
    const answer = await settled(w);
    const before = (await w.read()).record;
    await answer();
    const now = (await w.read()).record;
    expect(now.briefYes).toEqual(before.briefYes);
    expect(answers(now)).toBe(answers(before));
  });
});

const SRC = join(import.meta.dirname, "../../../src/marketing");
const WRITE = /\b(create|replace|marketingKeepRecord)\([^;]{0,80}"intake-chat"/;
const sources = (dir: string): string[] => readdirSync(dir,
  { withFileTypes: true }).flatMap((e) => e.isDirectory()
  ? sources(join(dir, e.name)) : [join(dir, e.name)]);

it("names every source file that writes an intake chat", () => {
  const writers = sources(SRC).filter((f) =>
    WRITE.test(readFileSync(f, "utf8")))
    .map((f) => f.slice(f.lastIndexOf("/") + 1)).sort();
  expect(writers).toEqual([
    "intake-chat-core.ts", // every chat road above
    "intake-chat-reopened.ts", // the ads form: reopens
    "intake-road-again.ts", // a new order: reopens
    "intake-watch-after.ts", // safe road and turns only
    "intake-watch-late.ts", // safe road and turns only
    "intake-watch-sent.ts", // safe road and turns only
    "service-order.ts", // our logo: never on a confirmed chat
  ]);
});
