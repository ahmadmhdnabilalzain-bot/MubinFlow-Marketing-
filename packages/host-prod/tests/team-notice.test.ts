// One notice to the team for each job matter, however often the runner
// looks.
import { marketingMemoryStore } from "@payroll/marketing/marketing";
import { memoryRecords } from "@payroll/marketing-worker-service";
import { describe, expect, it } from "vitest";
import { tellRowsAtPerson, tellTeam } from "../src/team-notice";

describe("the team is told of a job's matter once", () => {
  it("tells each open matter, once each", async () => {
    const records = memoryRecords();
    const put = (k: string, kind: string, status = "open") =>
      records.put("senior-queue", k, { client: "cafe", kind, status });
    await put("a", "triage");
    await put("b", "schedule-config-fault");
    await put("c", "piece-held");
    await put("d", "triage", "cleared");
    const sent: string[] = [];
    let up = false;
    const notify = { put: async (_c: string, n: { refersTo: string[] }) => {
      if (up) sent.push(n.refersTo[1]!);
      return { ok: up };
    } } as never;
    expect(await tellTeam(records, notify, "t")).toBe(0);
    up = true;
    expect(await tellTeam(records, notify, "t")).toBe(3);
    expect(await tellTeam(records, notify, "t")).toBe(0);
    expect(sent.sort()).toEqual(
      ["piece-held", "schedule-config-fault", "triage"]);
  });
  it("tells again for a new opening, and every kind unless named",
    async () => {
      const records = memoryRecords();
      const put = (at: string) => records.put("senior-queue", "k",
        { client: "cafe", kind: "form-flood", status: "open", at });
      const notify = { put: async () => ({ ok: true }) } as never;
      await put("1");
      expect(await tellTeam(records, notify, "t")).toBe(1);
      expect(await tellTeam(records, notify, "t")).toBe(0);
      await put("2");
      expect(await tellTeam(records, notify, "t")).toBe(1);
    });
  it("tells once more when a matter asks it, the age unchanged",
    async () => {
      const records = memoryRecords();
      const put = (more: object) => records.put("senior-queue", "k",
        { client: "cafe", kind: "film-unwatched", status: "open", at: "1",
          ...more });
      const keys: string[] = [];
      const notify = { put: async (_c: string,
        n: { idempotencyKey: string }) => {
        keys.push(n.idempotencyKey);
        return { ok: true };
      } } as never;
      await put({});
      expect(await tellTeam(records, notify, "t")).toBe(1);
      await put({ again: "2" });
      expect(await tellTeam(records, notify, "t")).toBe(1);
      expect(await tellTeam(records, notify, "t")).toBe(0);
      expect(new Set(keys).size).toBe(2);
    });
  it("does not announce again what was told before", async () => {
    const records = memoryRecords();
    await records.put("senior-queue", "k", { client: "cafe",
      kind: "triage", status: "open", at: "1" });
    await records.put("team-told", "k", { at: "0" });
    const notify = { put: async () => ({ ok: true }) } as never;
    expect(await tellTeam(records, notify, "t")).toBe(0);
  });
});

describe("a row both managers were silent on reaches a person", () => {
  const AT = "2026-12-21T06:00:00.000Z";
  const row = { client: "c1", kind: "talk-held" as const,
    subject: "picture J-3 p3", raisedAt: AT, answerBy: AT, figures: "held",
    clientWords: "Held.", owner: "account-manager" as const,
    shelf: "client-words" as const, escalatedAt: AT,
    escalatedTo: "operations-manager" as const };

  it("tells the team once, stored, naming the row", async () => {
    const store = marketingMemoryStore();
    await store.create("c1", "alarm", row as never);
    const records = memoryRecords();
    const sent: string[][] = [];
    const notify = { put: async (_c: string, n: { refersTo: string[] }) => {
      sent.push(n.refersTo); return { ok: true };
    } } as never;
    const tell = (at: string) => tellRowsAtPerson(records, notify, store,
      async () => ["c1"], at);
    // the operations manager still has its business day
    expect(await tell("2026-12-21T12:00:00.000Z")).toBe(0);
    expect(await tell("2026-12-23T06:00:00.000Z")).toBe(1);
    // asked again after a restart: the record says it was told
    expect(await tell("2026-12-24T06:00:00.000Z")).toBe(0);
    expect(sent).toEqual([["team-queue", "row", "picture J-3 p3"]]);
  });

  it("tells a later client's row where one client's rows throw",
    async () => {
      const store = marketingMemoryStore();
      await store.create("c2", "alarm", { ...row, client: "c2" } as never);
      const broken = { ...store, list: async (c: string, ...rest: unknown[]) =>
        c === "c1" ? Promise.reject(new Error("a bad record"))
          : (store.list as Function)(c, ...rest) } as typeof store;
      const sent: string[] = [];
      const notify = { put: async (c: string) => {
        sent.push(c); return { ok: true };
      } } as never;
      await expect(tellRowsAtPerson(memoryRecords(), notify, broken,
        async () => ["c1", "c2"], "2026-12-23T06:00:00.000Z"))
        .rejects.toThrow("c1: a bad record");
      expect(sent).toEqual(["c2"]);
    });

  it("tells nothing of a row that was closed", async () => {
    const store = marketingMemoryStore();
    await store.create("c1", "alarm", { ...row, closedAt: AT } as never);
    const notify = { put: async () => ({ ok: true }) } as never;
    expect(await tellRowsAtPerson(memoryRecords(), notify, store,
      async () => ["c1"], "2026-12-23T06:00:00.000Z")).toBe(0);
  });
});
