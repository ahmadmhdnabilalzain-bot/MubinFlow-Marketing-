// One door for kept files (server/release-ref.ts handOut): what an unpaid
// order made leaves by no road, and no new road can read a file past it.
import { createCited }
  from "../../../packages/marketing/tests/marketing/services/inputs-kit";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { createCanvas } from "@napi-rs/canvas";
import { loadFixture }
  from "../../../packages/contract/tests/marketing-fixture";
import { html } from "./home-orders-kit";
import { handOut } from "../src/server/release-ref";
import { CLIENT, jobWorld, markPaid } from "./job-world";

const hoisted = vi.hoisted(() => ({ seat: null as unknown }));
vi.mock("../src/server/seat", async (orig) => ({
  ...(await orig<typeof import("../src/server/seat")>()),
  requireClientPerson: async () => hoisted.seat,
  currentSeat: async () => hoisted.seat }));
vi.mock("next-intl/server", () => ({ getLocale: async () => "en",
  getTranslations: async () => Object.assign((k: string) => k,
    { has: () => false }) }));
vi.mock("next/link", () => ({ default: (p: { href: string;
  children: unknown }) => <a href={p.href}>{p.children as never}</a> }));

let w: Awaited<ReturnType<typeof jobWorld>>;
let ref = "";

beforeAll(async () => {
  w = await jobWorld();
  hoisted.seat = w.owner;
  const cv = createCanvas(80, 60);
  cv.getContext("2d").fillRect(0, 0, 80, 60);
  const put = await w.kit.ports.files.put(CLIENT, { purpose: "media",
    extension: "jpg", bytes: new Uint8Array(cv.toBuffer("image/jpeg")) });
  if (!put.ok) throw new Error(put.message);
  ref = put.ref;
  const post = JSON.parse(readFileSync(path.join(import.meta.dirname,
    "..", "..", "..", "packages", "contract", "tests", "fixtures",
    "marketing-product", "post.json"), "utf8"));
  const cal = loadFixture("content-calendar");
  const { release: _r, ...env } = cal["envelope"] as { release?: unknown };
  const s = w.kit.ports.store;
  await createCited(s, CLIENT,
      { client: CLIENT, jobNumber: w.job,
    period: "2026-12-01-31d", envelope: { ...env, client: CLIENT,
      version: 2, status: "released", release: { level: 0,
        by: "operations-manager", date: "2027-07-02" } },
    body: cal["body"] } as never);
  const made = await s.create(CLIENT, "post", { ...post, client: CLIENT,
    media: [ref] } as never);
  if (!made.ok) throw new Error(made.message);
}, 120_000);
afterAll(async () => { await w?.kit.close(); });

async function finish(q: Record<string, string>) {
  const Page = (await import("../src/app/client/finish/[job]/page"))
    .default;
  return html(await Page({
    params: Promise.resolve({ job: w.job }),
    searchParams: Promise.resolve(q) }));
}
const file = async () => (await import(
  "../src/app/api/file/[client]/[...ref]/route")).GET(
  new Request(`http://x/api/file/${CLIENT}/${ref}`), { params:
    Promise.resolve({ client: CLIENT, ref: ref.split("/") }) });

describe("a picture of an unpaid order", () => {
  it("is on the finishing page and its export once paid", async () => {
    await markPaid(w.kit, w.orderId, true);
    expect(await finish({ ref, export: "1" })).toContain("data:image/");
    expect((await file()).status).toBe(200);
  }, 60_000);
  it("is marked on that page until approved", async () => {
    await markPaid(w.kit, w.orderId, true);
    const got = await handOut("client", CLIENT, ref);
    if (got === null || got === "clean") throw new Error(String(got));
    const read = await w.kit.ports.files.read(CLIENT, ref);
    if (!read.ok) throw new Error(read.message);
    expect(Buffer.from(got.bytes).equals(Buffer.from(read.bytes)))
      .toBe(false);
  }, 60_000);
  it("leaves by neither while the order waits", async () => {
    await markPaid(w.kit, w.orderId, false);
    for (const q of [{}, { ref }, { ref, export: "1" }]) {
      const page = await finish(q as Record<string, string>);
      expect(page).not.toContain("data:image/");
      expect(page).not.toContain(encodeURIComponent(ref));
    }
    expect((await file()).status).toBe(404);
  }, 60_000);
});

const SRC = path.join(import.meta.dirname, "..", "src");
const all = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? all(path.join(dir, e.name))
      : /\.tsx?$/.test(e.name) ? [path.join(dir, e.name)] : []);
const READS = new RegExp("files\\.(read|readStream)\\("
  + "|\\{[^}]*\\b(readFile|streamFile)\\b[^}]*\\} from "
  + "\"[./]+(server/)?files\"");
/** Readers that need no door, each for its reason. A new file that
 * reads kept bytes fails until it asks handOut or is reasoned here. */
const OWN_REASON: Record<string, string> = {
  "server/files.ts": "the raw reads themselves",
  "app/client/model/[job]/route.ts": "the client's own upload",
  "server/chat-desk-engine.ts": "the client's own uploads",
  "server/profile-node.ts": "the client's own uploads",
  "server/data/mine-concepts.ts": "asks isPaid, then marks",
};

describe("every road that reads a kept file", () => {
  it("asks the one door, or says why it need not", () => {
    const past = all(SRC).filter((f) => {
      const text = readFileSync(f, "utf8");
      return READS.test(text) && !/\bhandOut\b/.test(text);
    }).map((f) => path.relative(SRC, f));
    expect(past.sort()).toEqual(Object.keys(OWN_REASON).sort());
  });
});
