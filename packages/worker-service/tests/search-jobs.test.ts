import { mkdtempSync, readdirSync } from "node:fs";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { JOBS } from "../src/jobs-table";
import { memoryRecords } from "../src/records";
import { sending } from "./sender-kit";
import { plainProblems, queuedMessages } from "../src/client-messages";
import { SERVICE_DEFAULTS } from "../src/settings";
import type { JobPorts } from "../src/types";
import {
  recordClientAct, recordClientStep, searchJobs, startSearchOrder,
  type SearchJobPorts,
} from "../src/search-jobs";
import type { SearchOrder } from "../src/search-order";
import {
  folderStore, folderZip, gateApprover, searchRules,
} from "../src/search-adapters";
import type { ChangeSet, FindingIn } from "../src/search-set";
import { changeSetOf } from "../src/search-set";
import { fixture } from "../../site-audit/tests/site";
import { siteAuditPort } from "../src/search-adapters";

const approvals = JSON.parse(readFileSync(new URL(
  "../../../org/approvals.json", import.meta.url), "utf8"));
const rules = searchRules(approvals);
const ev = [{ url: "https://client.example/" }];
const fx = (id: string, level: FindingIn["level"]): FindingIn => ({ id,
  level, owner: "seo-specialist", count: 1, evidence: ev });

function rig(over: Partial<SearchJobPorts> = {}) {
  const records = sending(memoryRecords());
  const notified: unknown[] = [];
  const ports: SearchJobPorts = { rules,
    audit: async (s) => (s === "audit-onpage"
      ? [fx("title-missing", "high")] : []),
    approve: gateApprover(), store: async () => undefined, ...over };
  const e = { records, settings: SERVICE_DEFAULTS, owner: "t",
    ports: { searchOrders: ports } as unknown as JobPorts,
    host: { run: {}, ports: { notify: { put: async (_c: string,
      n: unknown) => { notified.push(n); return { ok: true }; } },
    store: { get: async () => ({ ok: false }) } } } } as never;
  const row = JOBS.find((j) => j.id === "search-order")!;
  return { records, e, row, notified, ports,
    tick: (at = "2026-12-20T08:00:00Z") =>
      searchJobs(e, row, "c1", at) };
}
const pay = async (r: ReturnType<typeof rig>) => {
  for (const [s, p] of [["brief"], ["readback", "yes"], ["payment",
    "evt"]] as const) {
    expect((await recordClientStep(r.records, "c1", "S1", s, p)).ok)
      .toBe(true);
  }
};

/** The client reads the preview and approves it (the app's door). */
const approve = async (r: ReturnType<typeof rig>,
  at = "2026-12-20T09:00:00Z") =>
  recordClientAct(r.e, "c1", "S1", at, { kind: "approve" });

describe("the search order job", () => {
  it("is in the job table, run for each order", () => {
    expect(JOBS.find((j) => j.id === "search-order")?.every)
      .toBe("order");
  });
  it("waits for the client and says so once, in both languages",
    async () => {
      const r = rig();
      await startSearchOrder(r.records, "c1", "S1", "https://x.example/",
        false, undefined, ["en", "ar"]);
      expect((await r.tick())[0]?.state).toBe("waiting-client");
      await r.tick();
      const m = await queuedMessages(r.records, "c1");
      expect(m).toHaveLength(1);
      expect(plainProblems(m[0]!.en)).toEqual([]);
      expect(m[0]!.ar.length).toBeGreaterThan(0);
    });
  it("runs by itself after payment, keeps the record, tells the client "
    + "when it is whole, and does not run again", async () => {
    const r = rig();
    await startSearchOrder(r.records, "c1", "S1", "https://x.example/",
      false, undefined, ["en", "ar"]);
    await r.tick(); await pay(r);
    await r.tick();
    // the change set waits for the client now (4sy)
    const waiting = (await r.records.get<SearchOrder>("search-order",
      "c1/S1"))!;
    expect(waiting.done).toContain("preview");
    expect(waiting.done).not.toContain("handover");
    expect((await queuedMessages(r.records, "c1")).map((x) => x.kind))
      .toContain("preview");
    expect((await approve(r)).ok).toBe(true);
    await r.tick();
    const o = (await r.records.get<SearchOrder>("search-order", "c1/S1"))!;
    expect(o.done).toContain("handover");
    expect(o.set?.approval?.seat).toBe(rules.seat);
    // client memory: the order opened a record, the hand-over is in it
    const rec = (await r.records.get<{ pieces: { id: string;
      channel: string }[] }>("client-record", "c1"))!;
    expect(rec.pieces).toMatchObject([{ id: "S1/handover",
      channel: "search" }]);
    const kinds = (await queuedMessages(r.records, "c1")).map((x) => x.key);
    expect(kinds).toContain("search/S1/msg.done");
    expect(await r.tick()).toEqual([]);
  });
  it("a revision goes through the job; the third is declined and said",
    async () => {
      const r = rig();
      await startSearchOrder(r.records, "c1", "S1", "u", false, undefined,
        ["en", "ar"]);
      await r.tick(); await pay(r); await r.tick();
      const c = (t: string) => recordClientAct(r.e, "c1", "S1",
        "2026-12-20T10:00:00Z", { kind: "comment", text: t });
      expect((await c("change the title wording")).ok).toBe(true);
      await r.tick("2026-12-20T11:00:00Z");
      expect((await c("one more change")).ok).toBe(true);
      await r.tick("2026-12-20T12:00:00Z");
      expect((await c("and a third change")).ok).toBe(false);
      const keys = (await queuedMessages(r.records, "c1"))
        .map((x) => x.key);
      expect(keys.some((k) => /revising/.test(k))).toBe(true);
      expect(keys.some((k) => /revision-used/.test(k))).toBe(true);
    });
  it("silence approves after 48 hours through the clock", async () => {
    const r = rig();
    await startSearchOrder(r.records, "c1", "S1", "u", false, undefined, ["en",
      "ar"]);
    await r.tick(); await pay(r); await r.tick("2026-12-20T08:00:00Z");
    await r.tick("2026-12-21T09:00:00Z");
    const reminded = (await queuedMessages(r.records, "c1"))
      .map((x) => x.kind);
    expect(reminded).toContain("reminder");
    await r.tick("2026-12-22T09:00:00Z");
    const o = (await r.records.get<SearchOrder>("search-order", "c1/S1"))!;
    expect(o.approvedBy).toBe("silence");
    expect(o.done).toContain("handover");
  });
  it("a started order is not started twice", async () => {
    const r = rig();
    const a = await startSearchOrder(r.records, "c1", "S1", "u", false,
      undefined, ["en", "ar"]);
    a.done.push("brief");
    await r.records.put("search-order", "c1/S1", a);
    const b = await startSearchOrder(r.records, "c1", "S1", "other", true,
      undefined, ["en", "ar"]);
    expect(b.site).toBe("u");
    expect(b.done).toEqual(["brief"]);
  });
  it("a stuck order is reported and left alone", async () => {
    const r = rig({ audit: async () => { throw new Error("down"); } });
    await startSearchOrder(r.records, "c1", "S1", "u", false, undefined, ["en",
      "ar"]);
    await r.tick(); await pay(r);
    for (let i = 0; i < 3; i += 1) await r.tick();
    const o = (await r.records.get<SearchOrder>("search-order", "c1/S1"))!;
    expect(o.stuck).toMatch(/audit-technical/);
    expect(await r.tick()).toEqual([]);
  });
  it("the revise port writes the set again from the seat's notes",
    async () => {
      const notes: string[][] = [];
      let n = 0;
      const r = rig({
        approve: async (set, seat) => ({ seat, at: "", notes: ["add geo"],
          verdict: (n += 1) === 1 ? "returned" : "approved" }),
        revise: async (set: ChangeSet, nn: string[]) => {
          notes.push(nn);
          return changeSetOf(set.site, set.at, [fx("title-missing",
            "high"), fx("ai-no-jsonld", "medium")], undefined, ["en", "ar"]);
        } });
      await startSearchOrder(r.records, "c1", "S1", "u", false, undefined,
        ["en", "ar"]);
      await r.tick(); await pay(r); await r.tick();
      await approve(r); await r.tick();
      const o = (await r.records.get<SearchOrder>("search-order",
        "c1/S1"))!;
      expect(notes).toEqual([["add geo"]]);
      expect(o.set?.items.map((i) => i.id)).toContain("ai-no-jsonld");
      expect(o.set?.approval?.verdict).toBe("approved");
    });
});

describe("the real adapters", () => {
  it("read a site as a visitor, make the pack in a folder", async () => {
    const site = await fixture();
    const dir = mkdtempSync(path.join(tmpdir(), "search-pack-"));
    try {
      const r = rig({ audit: siteAuditPort({ allowLocal: true, gapMs: 0,
        maxPages: 6, maxChecks: 5, out: path.join(dir, "audit") }),
      store: folderStore(dir), storeZip: folderZip(dir) });
      // English only: a site's findings reach lines whose Arabic is held
      await startSearchOrder(r.records, "c1", "S1", site.url, false, undefined,
        ["en"]);
      await r.tick(); await pay(r); await r.tick();
      await approve(r); await r.tick();
      const o = (await r.records.get<SearchOrder>("search-order",
        "c1/S1"))!;
      expect(o.stuck).toBeUndefined();
      expect(o.set!.items.length).toBeGreaterThan(3);
      const files = readdirSync(path.join(dir, "c1", "S1")).sort();
      expect(files).toContain("change-set.en.md");
      expect(files).toContain("search-pack.zip");
      expect(site.hits.every((h) => ["GET", "HEAD"].includes(h.method)))
        .toBe(true);
    } finally { await site.close(); }
  }, 60_000);
  it("holds a set in Arabic with a line not yet passed, and says so",
    async () => {
      const site = await fixture();
      const dir = mkdtempSync(path.join(tmpdir(), "search-pack-"));
      try {
        const r = rig({ audit: siteAuditPort({ allowLocal: true, gapMs: 0,
          maxPages: 6, maxChecks: 5, out: path.join(dir, "audit") }),
        store: folderStore(dir), storeZip: folderZip(dir) });
        await startSearchOrder(r.records, "c1", "S1", site.url, false,
          undefined, ["en", "ar"]);
        await r.tick(); await pay(r); await r.tick();
        const o = (await r.records.get<SearchOrder>("search-order",
          "c1/S1"))!;
        expect(o.held).toContain("Arabic");
        expect(o.stuck).toBeUndefined();
        expect(o.done).not.toContain("handover");
        const told = (await queuedMessages(r.records, "c1"))
          .filter((m) => m.en.includes("English in its place"));
        expect(told).toHaveLength(1);
      } finally { await site.close(); }
    }, 60_000);
});
