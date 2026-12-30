// A delivered search pack is the client's to download (LEDGER 4rx): the
// same zip that was filed, after delivery only, to their own sign-in only,
// and still there after a restart.
import { mkdtempSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  deliveryZip, keepSearchZip, memoryRecords, newSearchOrder as newOrder,
  searchClientStep as clientStep, tickSearchOrder as tick,
  type SearchOrder, type SearchPorts,
} from "@payroll/marketing-worker-service";
import { describe, expect, it, vi } from "vitest";
import { GET } from "../src/app/client/messages/pack/[order]/route";
import { searchViewOf } from "../src/server/search-doors-node";

const state = vi.hoisted(() => ({ seat: null as any,
  records: null as any }));
vi.mock("../src/server/service-records", () => ({
  records: async () => state.records }));
vi.mock("../src/server/api-v1", () => ({
  seatOfRequest: async () => state.seat }));

const C = "c1";
const AT = "2026-12-20T08:00:00.000Z";
const rules = { seat: (JSON.parse(readFileSync(new URL(
  "../../../org/approvals.json", import.meta.url), "utf8")) as {
  matters: { performance: { seat: string } } }).matters.performance.seat };
const ev = [{ url: "https://client.example/" }];

const ports = (): SearchPorts => ({
  seen: async (_o: unknown, work: string) =>
    ({ brief: "b", client: "c", work }),
  audit: async (s) => s === "audit-onpage" ? [{ id: "title-missing",
    level: "high", owner: "seo-specialist", count: 2, evidence: ev }] : [],
  approve: async (_s, seat) => ({ seat, verdict: "approved", at: "",
    notes: [] }),
  store: async () => undefined, storeZip: keepSearchZip });

/** An order walked to its change set, or on to its delivery. */
async function order(delivered: boolean) {
  process.env["MARKETING_ZIPS_DIR"] = mkdtempSync(
    path.join(os.tmpdir(), "packs-"));
  state.records = memoryRecords();
  state.seat = { reader: "client", client: C };
  const o = newOrder("S1", C, "https://client.example/", false, undefined,
    ["en"]);
  clientStep(o, "brief"); clientStep(o, "readback", "yes");
  clientStep(o, "payment", "evt");
  const p = ports();
  await tick(o, p, AT, rules);
  if (delivered) {
    o.done.push("client-approval");
    o.approvedBy = "client";
    await tick(o, p, AT, rules);
  }
  await state.records.put("search-order", `${C}/S1`, o);
  return o;
}
const get = (id = "S1") => GET(new Request(`http://x/pack/${id}`),
  { params: Promise.resolve({ order: id }) });
const view = async () => {
  const v = await searchViewOf(state.records, C, "S1", "en");
  return v.found ? v.pack : undefined;
};

describe("the client's search pack", () => {
  it("is downloaded after delivery, byte for byte as filed", async () => {
    const o = await order(true);
    expect(o.stuck).toBeUndefined();
    expect(await view()).toBe(true);
    const r = await get();
    expect(r.status).toBe(200);
    expect(r.headers.get("content-disposition")).toContain(o.zip!.name);
    const bytes = Buffer.from(await r.arrayBuffer());
    expect(bytes.equals((await deliveryZip(o.pack!, ["en"])).bytes))
      .toBe(true);
    // a restart reads the same file from the disk
    expect((await get()).status).toBe(200);
  });

  it("has no button and no file before delivery", async () => {
    await order(false);
    expect(await view()).toBeUndefined();
    expect((await get()).status).toBe(404);
  });

  it("gives another client nothing", async () => {
    await order(true);
    state.seat = { reader: "client", client: "c2" };
    expect((await get()).status).toBe(404);
    state.seat = { reader: "operator", client: null };
    expect((await get()).status).toBe(403);
    state.seat = null;
    expect((await get()).status).toBe(401);
  });
});

it("a delivery that cannot file its zip never says it is ready",
  async () => {
    const o: SearchOrder = await order(false);
    const said: string[] = [];
    const p: SearchPorts = { ...ports(), storeZip: async () => {
      throw new Error("the disk is full");
    }, tell: async (_o, key) => { said.push(key); } };
    o.done.push("client-approval");
    o.approvedBy = "client";
    await tick(o, p, AT, rules);
    expect(o.done).not.toContain("handover");
    expect(said.filter((k) => k.endsWith("/delivery"))).toEqual([]);
  });
