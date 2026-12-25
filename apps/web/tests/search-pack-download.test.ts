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
import { seatOfAccess } from "../src/server/api-tokens";
import { handleApi } from "../src/server/api-v1";
import { scriptedCode } from "../src/server/auth";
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

/** A second client with its own account, signed in by its own code. */
async function otherClient() {
  const s = w.kit.ports.store, at = new Date().toISOString();
  const id = "olive-cafe", email = "boss@olive.example";
  await s.create("operator-own", "client-number", { client: "operator-own",
    n: 13, owner: id, at });
  await s.create(id, "client-file", { client: id, number: "C-0013",
    strict: true, createdAt: at });
  await s.create(id, "signup-account", { client: id,
    business: "Olive Cafe", email, mobile: "+971500000002", createdAt: at });
  const open = (p: string, b: unknown) => handleApi(new Request(
    `http://x/marketing/api/v1${p}`, { method: "POST", headers: {
      "content-type": "application/json", "x-forwarded-for": "10.3.0.2" },
    body: JSON.stringify(b) }), p.split("/").filter(Boolean));
  await open("/auth/code", { email });
  const t = await (await open("/auth/token", { email, device: "p",
    code: scriptedCode(email)! })).json() as { accessToken: string };
  return (await seatOfAccess(t.accessToken))!.seat;
}

beforeAll(async () => {
  w = await jobWorld();
  seats.set("owner", w.owner);
  const olive = await otherClient();
  seats.set("other", olive);
  // the same sign-in claiming this client's name is refused by Identity
  seats.set("posing", { ...olive, client: CLIENT });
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
    expect((await get("posing", "S1")).status).toBe(404);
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
