// The search order's delivery pack (the "Your pack is ready" line): the
// client it was made for downloads it once the order is paid and
// approved; nobody else gets it, and nothing leaves before.
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { newSearchOrder, type SearchOrder }
  from "@payroll/marketing-worker-service";
import { GET as download } from
  "../src/app/client/messages/download/search/[order]/route";
import { records } from "../src/server/chat";
import { searchViewOf } from "../src/server/search-doors-node";
import { keepZip } from "../src/server/zip-store";
import { CLIENT, jobWorld } from "./job-world";

const seats = new Map<string, unknown>();
vi.mock("../src/server/api-v1", async (orig) => ({
  ...(await orig<typeof import("../src/server/api-v1")>()),
  seatOfRequest: async (r: Request) => seats.get(
    r.headers.get("x-seat") ?? "") ?? null }));

process.env["MARKETING_AUTH"] = "scripted";
const folder = mkdtempSync(path.join(tmpdir(), "pack-"));
process.env["MARKETING_SERVICE_FOLDER"] = folder;
process.env["MARKETING_ZIPS_DIR"] = path.join(folder, "zips");
type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
const bytes = Buffer.from("PK-search-pack");

async function order(id: string, over: Partial<SearchOrder>) {
  const o = newSearchOrder(id, CLIENT, "https://client.example/", false);
  Object.assign(o, { paid: true, done: ["client-approval", "handover"],
    zip: { name: "search-pack.zip", paths: ["guide.md"],
      ref: keepZip(CLIENT, bytes) } }, over);
  await (await records()).put("search-order", `${CLIENT}/${id}`, o);
}
const get = (seat: string, id: string) => download(
  new Request("http://x/d", { headers: { "x-seat": seat } }),
  { params: Promise.resolve({ order: id }) });

beforeAll(async () => {
  w = await jobWorld();
  seats.set("owner", w.owner);
  seats.set("other", { ...w.owner, client: "olive-cafe" });
  await order("S1", {});
  await order("S2", { paid: false });
  await order("S3", { done: ["preview"] });
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

describe("the search pack download", () => {
  it("gives its own client the stored zip", async () => {
    const r = await get("owner", "S1");
    expect(r.status).toBe(200);
    expect(r.headers.get("content-disposition"))
      .toBe("attachment; filename=\"search-pack.zip\"");
    expect(Buffer.from(await r.arrayBuffer())).toEqual(bytes);
  });
  it("refuses another client, and anyone not signed in", async () => {
    expect((await get("other", "S1")).status).toBe(404);
    expect((await get("nobody", "S1")).status).toBe(401);
  });
  it("gives nothing before payment and approval", async () => {
    expect((await get("owner", "S2")).status).toBe(404);
    expect((await get("owner", "S3")).status).toBe(404);
    expect((await get("owner", "../S1")).status).toBe(404);
  });
  it("says on the client's page when there is a pack", async () => {
    const at = async (id: string) =>
      searchViewOf(await records(), CLIENT, id, "en");
    expect(await at("S1")).toMatchObject({ download: true });
    expect(await at("S2")).not.toHaveProperty("download");
  });
});
