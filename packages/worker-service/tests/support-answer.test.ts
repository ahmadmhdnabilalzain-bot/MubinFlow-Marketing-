// LEDGER 4rm, 4qp: the service's tick gives open support entries to
// their seats, and a failing drafter never stops the tick.
import { tryCounter } from "../../marketing/tests/marketing/try-counter-kit";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  marketingAnswerSupport, marketingFileSupport,
} from "@payroll/marketing/marketing";
import { marketingToolHost }
  from "../../marketing/tests/marketing/services/pointed-host";
import { createService } from "../src/service";
import { memoryRecords } from "../src/records";
import { pilotHost } from "../src/pilot-host";
import { claudeSeatDrafter, readDraft, SUPPORT_SYSTEM } from
  "../src/support-draft";
import { addClient, fakeJobs, open } from "./kit";

// a client who has bought nothing
const bare = { list: async () => ({ ok: true, records: [] }) } as never;

describe("support answers by the clock", () => {
  it("a tick answers an open entry and records the job state",
    async () => {
      const p = await open();
      await addClient(p, "demo-bakery");
      const store = p.ports.store;
      const f = await marketingFileSupport({ limit: tryCounter(), store,
        now: () =>
        "2026-12-20T09:00:00.000Z", fallbackClient: "demo-bakery" },
      { client: "demo-bakery", topic: "delivery",
        visitor: "v-1", email: "owner@placeholder.example",
          message: "Where is it?",
        lang: "en" });
      expect(f.ok).toBe(true);
      const seen: string[] = [];
      const records = memoryRecords();
      const s = createService({ host: pilotHost(p), jobs: fakeJobs().ports,
        records, support: (at) => marketingAnswerSupport({ store,
          now: () => at }, async (a) => { seen.push(a.seat);
          return { ok: true, en: "It is on its way.",
            ar: "إنه في الطريق إليك.", settled: true }; }) });
      await s.tick();
      expect(seen).toEqual(["operations-manager"]);
      const sent = async () => {
        const m = await store.list("demo-bakery", "client-message");
        return m.ok && m.records.some((x) => x.record.reason
          === "support-reply"
          && x.record.to === "owner@placeholder.example");
      };
      // the seat's own words wait for another seat
      expect(await sent()).toBe(false);
      const talks = await store.list("demo-bakery", "consult");
      const talk = talks.ok ? talks.records.find((x) =>
        x.record.channel === "support") : undefined;
      expect(talk?.record).toMatchObject({ asker: "managing-director",
        to: "operations-manager" });
      // the passer says yes through its own tool, on its own task
      const task = await store.get("demo-bakery", "task",
        talk!.record.askerTask);
      if (!task.ok) throw new Error(task.message);
      const tools = marketingToolHost(p.ports, {} as never, {});
      const said = await tools.forRun({ client: "demo-bakery",
        agent: "managing-director", task: task.record, step: {
          kind: "start", artifact: task.record.artifact, version: 1,
          by: "managing-director" } as never })
        .call("talk_close", { client: "demo-bakery",
          talk: talk!.record.id, settled: true,
          words: "I pass it." });
      expect(said.ok, said.ok ? "" : said.message).toBe(true);
      await s.tick();
      expect(await sent()).toBe(true);
      const st = await records.get("job-state", "-/support-answer");
      expect(st).toMatchObject({ state: "done" });
      await p.close();
    }, 120_000);
  it("a drafter that throws is recorded, and the tick goes on",
    async () => {
      const p = await open();
      await addClient(p, "demo-bakery");
      const records = memoryRecords();
      const s = createService({ host: pilotHost(p), jobs: fakeJobs().ports,
        records, support: async () => { throw new Error("model down"); } });
      await s.tick();
      expect(await records.get("job-state", "-/support-answer"))
        .toMatchObject({ state: "retrying", lastError: "model down" });
      await p.close();
    }, 120_000);
});

describe("the kept approvals by the clock", () => {
  it("a tick asks for them and records the job, a failure too",
    async () => {
      const p = await open();
      await addClient(p, "demo-bakery");
      const records = memoryRecords();
      let asked = 0;
      const s = createService({ host: pilotHost(p), jobs: fakeJobs().ports,
        records, kept: async () => { asked += 1;
          if (asked > 1) throw new Error("store down"); } });
      await s.tick();
      expect(await records.get("job-state", "-/kept-approvals"))
        .toMatchObject({ state: "done" });
      await s.tick();
      expect(await records.get("job-state", "-/kept-approvals"))
        .toMatchObject({ state: "retrying", lastError: "store down" });
      await p.close();
    }, 120_000);
});

describe("the seat's draft", () => {
  it("reads the JSON object out of the answer", () => {
    expect(readDraft('Here: {"en":"Hi","ar":"مرحبا","settled":true}'))
      .toEqual({ ok: true, en: "Hi", ar: "مرحبا", settled: true });
    expect(readDraft("no json")).toBeNull();
    // empty words are an answer with nothing in it, not a failed call
    expect(readDraft('{"en":"","ar":"x","settled":true}'))
      .toEqual({ ok: true, en: "", ar: "x", settled: true });
    expect(readDraft('{"en":"a","ar":"b"}')).toBeNull();
  });
  it("tells the last seat the owner decides money and exceptions", () => {
    const last = SUPPORT_SYSTEM("managing-director", "money-scope", true);
    expect(last).toContain("You are the last seat");
    expect(last).toContain("the owner's decision");
    expect(SUPPORT_SYSTEM("account-manager", "client-comms"))
      .not.toContain("last seat");
  });
  it("tells the seat the agency's rules, with no VAT and no AI wording",
    () => {
      const s = SUPPORT_SYSTEM("account-manager", "client-comms");
      expect(s).toContain("thirty days of silence");
      expect(s).toContain("Never write the letters AI");
      expect(s).toContain("never mention VAT");
    });
});

describe("the seat's drafter names a refusal for cost", () => {
  const rootWith = (script: string) => {
    const root = mkdtempSync(path.join(tmpdir(), "draft-root-"));
    mkdirSync(path.join(root, "tools"));
    writeFileSync(path.join(root, "tools/claude-seat.mjs"), script);
    return root;
  };
  const ask = { client: "demo-bakery", seat: "managing-director",
    round: 1, matter: "money-scope",
    topic: "payment", lang: "en" as const, email: "a@placeholder.example",
    message: "hello" };
  it("says over-cap when the gateway refused the reply for its spend",
    async () => {
      const root = rootWith('console.error("seat spend refused: this call '
        + 'may cost up to USD 0.40; the cap is USD 0.25");process.exit(1)');
      const d = await claudeSeatDrafter(root, root, bare)(ask);
      expect(d).toMatchObject({ ok: false, code: "over-cap" });
    });
  it("says nothing special for any other failure", async () => {
    const root = rootWith('console.error("boom");process.exit(1)');
    const d = await claudeSeatDrafter(root, root, bare)(ask);
    expect(d.ok).toBe(false);
    expect("code" in d).toBe(false);
  });
});
