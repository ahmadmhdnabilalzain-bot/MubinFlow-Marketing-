// The client's doors on the search order (LEDGER 4ry, 4sy): what the
// preview shows in each language, who may see it, and the two acts
// through the one function that holds the rules.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  memoryRecords, newSearchOrder, queuedMessages, tickSearchOrder,
  type SearchOrder, type SearchPorts,
} from "@payroll/marketing-worker-service";
import {
  actOnSearch, outboxOf, searchIdOf, searchViewOf,
} from "../src/server/search-doors-node";

const approvals = JSON.parse(readFileSync(new URL(
  "../../../org/approvals.json", import.meta.url), "utf8"));
const matter = approvals.matters.performance;
const rules = { seat: matter.seat as string, escalateTo:
  approvals.escalation[matter.seat] as string };
const ev = [{ url: "https://client.example/" }];
const ports: SearchPorts = {
  audit: async (s) => (s === "audit-onpage" ? [{ id: "title-missing",
    level: "high", owner: "seo-specialist", count: 2, evidence: ev }] : []),
  approve: async (_s, seat) => ({ seat, verdict: "approved", at: "",
    notes: [] }),
  store: async () => undefined,
    storeZip: async () => "zips/c1/stand-in.zip",
  seen: async (_o, work) => ({ brief: "b", client: "c", work }) };

async function rig() {
  const records = memoryRecords();
  const notified: unknown[] = [];
  const env = { records, host: { ports: { notify: { put: async (
    _c: string, n: unknown) => { notified.push(n); return { ok: true }; } },
  store: { get: async () => ({ ok: false }) } } } } as never;
  // 5bf: nothing is written for a client who named no language
  const o = newSearchOrder("S1", "c1", "https://client.example/", false,
    undefined, ["en", "ar"]);
  o.done.push("brief", "readback", "payment"); o.paid = true;
  await tickSearchOrder(o, ports, "2026-12-20T08:00:00Z", rules);
  await records.put("search-order", "c1/S1", o);
  return { records, env, o };
}
const get = (r: Awaited<ReturnType<typeof rig>>) =>
  r.records.get<SearchOrder>("search-order", "c1/S1");

describe("the preview", () => {
  it("reads the order id out of the link, and nothing else", () => {
    expect(searchIdOf("search/S1")).toBe("S1");
    expect(searchIdOf("search/../x")).toBeNull();
    expect(searchIdOf("piece/1")).toBeNull();
    expect(searchIdOf(undefined)).toBeNull();
  });
  it("shows the waiting set in both languages, with where it was seen",
    async () => {
      const r = await rig();
      const en = await searchViewOf(r.records, "c1", "S1", "en");
      const ar = await searchViewOf(r.records, "c1", "S1", "ar");
      if (!en.found || !ar.found) throw new Error("not found");
      expect(en.state).toBe("waiting");
      expect(en.canComment).toBe(true);
      expect(en.items.length).toBeGreaterThan(0);
      expect(en.items[0]!.title.length).toBeGreaterThan(3);
      expect(en.items[0]!.where).toEqual(["https://client.example/"]);
      // the Arabic reads as Arabic once its group is gated, else English
      expect(ar.items[0]!.title.length).toBeGreaterThan(3);
    });
  it("is never shown to another client", async () => {
    const r = await rig();
    expect((await searchViewOf(r.records, "c2", "S1", "en")).found)
      .toBe(false);
    expect((await searchViewOf(r.records, "c1", "S9", "en")).found)
      .toBe(false);
  });
  it("shows the filed monthly report, to its own client only",
    async () => {
      const r = await rig();
      const before = await searchViewOf(r.records, "c1", "S1", "en");
      expect(before).not.toHaveProperty("report");
      const o = (await get(r))!;
      o.report = { text: "Month one.\n\nFigures.",
        madeAt: "2027-01-20T08:00:00Z" };
      await r.records.put("search-order", "c1/S1", o);
      expect(await searchViewOf(r.records, "c1", "S1", "ar"))
        .toMatchObject({ report: "Month one.\n\nFigures." });
      expect(await searchViewOf(r.records, "c2", "S1", "en"))
        .toEqual({ found: false });
    });
  it("an order not yet shown shows no items", async () => {
    const r = await rig();
    const o = (await get(r))!;
    o.done = o.done.filter((x) => x !== "preview");
    await r.records.put("search-order", "c1/S1", o);
    const v = await searchViewOf(r.records, "c1", "S1", "en");
    expect(v).toMatchObject({ found: true, state: "preparing", items: [] });
  });
});

describe("the two acts", () => {
  it("approve is kept by the client, once", async () => {
    const r = await rig();
    expect((await actOnSearch(r.env, "c1", "S1", { kind: "approve" })).ok)
      .toBe(true);
    const v = await searchViewOf(r.records, "c1", "S1", "en");
    expect(v).toMatchObject({ state: "approved", approvedBy: "client" });
    expect((await actOnSearch(r.env, "c1", "S1", { kind: "approve" })).ok)
      .toBe(false);
  });
  it("two revision rounds; the third comment is declined in words",
    async () => {
      const r = await rig();
      const c = (text: string) => actOnSearch(r.env, "c1", "S1",
        { kind: "comment", text });
      expect((await c("change the title wording")).ok).toBe(true);
      let o = (await get(r))!;
      expect(o.revised).toBe(1);
      expect(o.done).not.toContain("preview");
      // the order is put back to be written again; it is shown again
      await tickSearchOrder(o, ports, "2026-12-20T10:00:00Z", rules);
      await r.records.put("search-order", "c1/S1", o);
      expect((await c("and the heading")).ok).toBe(true);
      o = (await get(r))!;
      expect(o.revised).toBe(2);
      await tickSearchOrder(o, ports, "2026-12-20T11:00:00Z", rules);
      await r.records.put("search-order", "c1/S1", o);
      const again = await c("one more");
      expect(again.ok).toBe(false);
      const v = await searchViewOf(r.records, "c1", "S1", "en");
      expect(v).toMatchObject({ state: "waiting", canComment: false });
      const keys = (await queuedMessages(r.records, "c1")).map((m) =>
        m.key);
      expect(keys.filter((k) => /revising/.test(k))).toHaveLength(2);
      expect(keys.some((k) => /revision-used/.test(k))).toBe(true);
    });
  it("an act on an order that is not the client's is refused", async () => {
    const r = await rig();
    expect((await actOnSearch(r.env, "c2", "S1", { kind: "approve" })).ok)
      .toBe(false);
  });
});

describe("the message list", () => {
  it("lists the client's own messages, newest first, with links",
    async () => {
      const r = await rig();
      await actOnSearch(r.env, "c1", "S1", { kind: "comment",
        text: "change the title wording" });
      const list = await outboxOf(r.records, "c1", "en");
      expect(list.length).toBeGreaterThan(0);
      expect(list.every((m) => m.text.length > 0)).toBe(true);
      expect(await outboxOf(r.records, "c2", "en")).toEqual([]);
    });
});
