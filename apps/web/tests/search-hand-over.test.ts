// The search hand-over says "started" only when an order is on file. Else
// the account manager gets one row with what is missing, the start is
// tried again at the next hand-over, and it starts once.
import { marketingStandingPrint } from
  "../../../packages/marketing/src/marketing/services/intake-verdict";
import { describe, expect, it } from "vitest";
import {
  MARKETING_NO_LIST_SHOWN, marketingMemoryHost, marketingOpenJob,
  type MarketingIntakeAgent,
} from "@payroll/marketing/marketing";
import { MARKETING_INTAKE_FIELDS } from "@payroll/contract";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { marketingIntakeLine }
  from "../../../packages/marketing/src/marketing/services/intake-lines";
import { chatAct, type ChatPeople } from "../src/server/chat-run";
import { named, logoFile, LICENCE } from
  "../../../packages/marketing/tests/marketing/services/true-answers";
import { DIFFERENCE, POSITIONING } from "./positioning-fixture";

import { STORY, heldReviewer } from
  "../../../packages/marketing/tests/marketing/services/intake-chat-kit";
/** The attached file named on the logo line, as the seat does. */
const naming = (agent: MarketingIntakeAgent): MarketingIntakeAgent =>
  async (i) => named(i.state.uploads, await agent(i));
const at = "2026-12-20T09:00:00.000Z";
const S = "search-optimisation" as const, C = "c1";
const NEEDS = [{ id: "offer", what: "What is sold", step: "concept",
  why: "the page says it", without: "it is guessed", must: true,
  way: "known" as const, status: "met" as const }];

function people(said: Record<string, string>): ChatPeople {
  let n = 0;
  const f = MARKETING_INTAKE_FIELDS[S];
  // read at each turn: the client may give a thing later
  const consent = (x: string) =>
    marketingIntakeLine(S, x)?.answer === "consent";
  // a consent is declared once, on the turn that heard the answer
  let heard = false;
  const lines = () => [...f.required, ...f.optional]
    .filter((x) => !(heard && consent(x))).map((field) => ({
    field, value: said[field] ?? (field === "notReady" ? "nothing"
      : field === "licence" ? LICENCE
      : `answer for ${field}`),
    // a consent line says the answer and the question that asked for it
    answer: "yes" as const, question: "Tell me about it." }));
  const floor = () => {
    const now = lines();
    heard = true;
    return now;
  };
  return { reviewer: heldReviewer,
  agent: naming((async () => n++ < 1 ? { say: "Tell me about it." }
    : { say: `Send this? ${DIFFERENCE}. We deliver: Your search, as `
      + "agreed.", positioning: POSITIONING, ready: true, floor: floor(),
    needs: NEEDS, brief: [{ heading: "Business", text: "A home bakery." }],
    brandSource: { kind: "none" },
    sector: { words: "A home bakery", id: "food-drink" },
    benchmarks: [],
    assets: { copy: true, photos: false, logo: false },
    deliverables: ["Your search, as agreed"] }) as MarketingIntakeAgent) };
}

/** `onFile`: a language as an older record holds it, which the chat no
 * longer records (the line takes only english and arabic). */
async function handOver(said: Record<string, string>, onFile?: string) {
  const ports = marketingMemoryHost({ start: at }).ports;
  const records = memoryRecords();
  const who = { ...people(said), records };
  const act = (kind: string, more: object = {}) => chatAct(ports, who,
    { kind, client: C, service: S, order: "o-1", ...more } as never);
  const put = async (value: string) => {
    const l = await ports.store.list(C, "intake-chat");
    if (!l.ok) throw new Error(l.message);
    const { record, version } = l.records[0]!;
    const language = { ...record.floor["language"]!, value };
    const older = { ...record, floor: { ...record.floor, language } };
    // as it was reviewed then: the verdict stands on what is on file
    const w = await ports.store.replace(C, "intake-chat", { ...older,
      review: { ...older.review!,
        print: marketingStandingPrint(older) } }, version);
    if (!w.ok) throw new Error(w.message);
  };
  for (const [kind, more] of [["start", {}],
    ["upload", { files: [logoFile()],
      text: `all, I like example.com. ${STORY}` }],
    ["confirm", { text: "Confirmed",
      // the page showed no list to approve
      shown: MARKETING_NO_LIST_SHOWN }]] as const) {
    if (kind === "confirm" && onFile) await put(onFile);
    const got = await act(kind, more);
    expect(got.ok, `${kind}: ${JSON.stringify(got)}`).toBe(true);
  }
  // a job on file, so the history line would be written
  await ports.store.create(C, "client-file", { client: C,
    number: "C-0007", strict: false, createdAt: at });
  const job = await marketingOpenJob({ store: ports.store,
    now: () => at }, { client: C, kind: S, title: "Search", order: "o-1",
    by: { kind: "agent", id: "operations-manager" } });
  expect(job.ok ? "" : job.message).toBe("");
  const done = await act("hand-over");
  const started = async () => {
    const h = await ports.store.list(C, "job-history",
      (e) => e.what.includes("search-order started"));
    return h.ok ? h.records.length : -1;
  };
  const rows = async () => {
    const l = await ports.store.list(C, "alarm",
      (a) => a.closedAt === undefined);
    return l.ok ? l.records.map((x) => x.record) : [];
  };
  return { ports, records, act, done, started, rows };
}

const GOOD = { site: "example.ae", language: "english, arabic" };

describe("a search hand-over that starts no order", () => {
  it.each([["no site", { ...GOOD, site: "none" }, /site|address/],
    ["no language we write", GOOD, /language/, "French only"],
    ["Arabic only", { ...GOOD, language: "arabic" }, /Arabic/]])(
    "%s: says nothing started and tells the account manager",
    async (_n, said, why, onFile?: string) => {
      const x = await handOver(said, onFile);
      expect(x.done).toEqual({ ok: true });
      expect(await x.records.list("search-order")).toEqual([]);
      expect(await x.started()).toBe(0);
      const rows = await x.rows();
      expect(rows.map((r) => r.owner)).toEqual(["account-manager"]);
      expect(rows[0]!.figures).toMatch(why);
      await x.act("hand-over");
      expect(await x.rows()).toHaveLength(1);
    });
  it("starts once when the missing thing has come in", async () => {
    const said = { ...GOOD, site: "none" };
    const x = await handOver(said);
    said.site = "example.ae";
    for (const [kind, more] of [
      ["reopen", { text: "My site is example.ae" }],
      ["reply", { text: `all, I like example.com. ${STORY}` }],
      ["confirm", { text: "Confirmed", shown: MARKETING_NO_LIST_SHOWN }],
      ["hand-over", {}]] as const) {
      const got = await x.act(kind, more);
      expect(got.ok, `${kind}: ${JSON.stringify(got)}`).toBe(true);
    }
    expect((await x.records.list("search-order")).length).toBe(1);
    expect(await x.started()).toBe(1);
    expect(await x.rows()).toEqual([]);
  });
});

describe("a closed row that comes up again", () => {
  it("opens again when a hand-over starts nothing", async () => {
    const x = await handOver({ ...GOOD, site: "none" });
    const l = await x.ports.store.list(C, "alarm");
    if (!l.ok) throw new Error(l.message);
    const { record, version } = l.records[0]!;
    await x.ports.store.replace(C, "alarm", { ...record, closedAt: at },
      version);
    for (const [kind, more] of [
      ["reopen", { text: "Please try again" }],
      ["reply", { text: `all, I like example.com. ${STORY}` }],
      ["confirm", { text: "Confirmed", shown: MARKETING_NO_LIST_SHOWN }],
      ["hand-over", {}]] as const) {
      expect((await x.act(kind, more)).ok).toBe(true);
    }
    expect(await x.rows()).toHaveLength(1);
  });
});
