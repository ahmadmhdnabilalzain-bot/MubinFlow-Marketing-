// Made work is shown to nobody while its order waits for payment: every
// page and file route that hands it out, shown on the paid order first
// and then asked again on the same order unpaid.
import { createCited }
  from "../../../packages/marketing/tests/marketing/services/inputs-kit";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync }
  from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { marketingTalkOpen } from "@payroll/engine/marketing";
import { createCanvas } from "@napi-rs/canvas";
import { NextRequest } from "next/server";
import { approvalOrder }
  from "../../../tools/fixtures/site-approval-order.mjs";
import { sceneCard } from "../src/server/data/mine-scene";
import { pieceShown, asksOf } from "../src/server/data/mine-ask";
import { studyOf } from "../src/server/data/social-form-write";
import { serviceRecords } from "../src/server/social-view-node";
import { loadFixture }
  from "../../../packages/contract/tests/marketing-fixture";
import { siteDocsOf } from "../src/server/client-docs";
import { scriptCard } from "../src/server/data/mine-film";
import { zipOf } from "../src/server/data/mine-thread";
import { ideaPicture, logoScreen } from "../src/server/logo-view";
import { actOn, monthOf, pieceOf } from "../src/server/social-view";
import {
  confirmSocialBrief, fileRecords, openSocialOrder, recordsPorts,
  socialTick,
} from "../src/server/social-test-kit";
import { Finishing } from "../src/components/client/finishing";
import { logoDo } from "../src/server/logo-view";
import { fileHeld } from "../src/server/made-work";
import { fileTalkShut } from "../src/server/talk-shut";
import { signPreviewLink } from "../src/lib/preview-link";
import { CLIENT, jobWorld, markPaid } from "./job-world";
import { keepZip } from "@payroll/marketing-worker-service";
import { createHash } from "node:crypto";
import { asSold } from "./social-sold";

const slot = globalThis as unknown as { __mubinScene?: unknown };
const hoisted = vi.hoisted(() => ({ seat: null as unknown }));
vi.mock("../src/server/seat", async (orig) => ({
  ...(await orig<typeof import("../src/server/seat")>()),
  requireClientPerson: async () => hoisted.seat,
  currentSeat: async () => hoisted.seat }));
vi.mock("../src/server/services", async (orig) => {
  const real = await orig<typeof import("../src/server/services")>();
  return { services: async () => {
    const s = await real.services();
    return { ...s, queue: { ...s.queue, list: async () => ({ ok: true,
      entries: [{ id: "d-1", for: "client", kind: "document",
        why: { message: "" }, prepared: { move: "approve",
          artifact: "agency-recommendation", version: 1,
          document: { body: {} } } }] }) } } as never;
  } };
});
vi.mock("next-intl/server", () => ({ getLocale: async () => "en",
  getTranslations: async () => (k: string) => k }));
vi.mock("../src/server/api-v1", async (orig) => ({
  ...(await orig<typeof import("../src/server/api-v1")>()),
  seatOfRequest: async () => hoisted.seat }));

const folder = mkdtempSync(path.join(tmpdir(), "unpaid-"));
const KEY = "unpaid-test-key", SOCIAL = "unpaid-social";
let w: Awaited<ReturnType<typeof jobWorld>>;
let docs: string;
let film: { MARKETING_ORDERS_DIR: string };
const LOGO = "unpaid-logo", PNG = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB"
  + "CAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
const ZIP = Buffer.from("PK-unpaid");
const AD_REF = `files/${CLIENT}/made.jpg`;

beforeAll(async () => {
  process.env["MARKETING_SERVICE_FOLDER"] = folder;
  process.env["MARKETING_PREVIEW_FOLDER"] = path.join(folder, "pre");
  process.env["MARKETING_PREVIEW_KEY"] = KEY;
  process.env["MARKETING_TUNE_FOLDER"] = path.join(folder, "tune");
  process.env["MARKETING_ZIPS_DIR"] = path.join(folder, "zips");
  w = await jobWorld();
  hoisted.seat = w.owner;
  docs = (await approvalOrder(CLIENT)).dir;
  process.env["MARKETING_ORDERS_DIR"] = docs;
  process.env["MARKETING_REPO_ROOT"] =
    path.resolve(import.meta.dirname, "../../..");
  const pre = path.join(folder, "pre", CLIENT, w.job);
  mkdirSync(pre, { recursive: true });
  const cv = createCanvas(80, 60);
  cv.getContext("2d").fillRect(0, 0, 80, 60);
  writeFileSync(path.join(pre, "preview.jpg"),
    cv.toBuffer("image/jpeg"));
  const tune = path.join(folder, "tune", CLIENT, w.job);
  mkdirSync(tune, { recursive: true });
  writeFileSync(path.join(tune, "tune.json"), JSON.stringify({
    preset: "mesh", tokens: ["#10151c", "#c8553d", "#f4efe6"] }));
  // one month of posts, made by the real job
  const rec = fileRecords(path.join(folder, "service"));
  await w.kit.ports.store.create(CLIENT, "signup-order", {
    ...(await order(w.orderId)), id: SOCIAL, service: "organic-social",
    orderedServices: ["organic-social"] } as never);
  await openSocialOrder(rec, { client: CLIENT, order: SOCIAL,
    business: "Kestrel Bakery", count: 1, regulated: false });
  await confirmSocialBrief(rec, CLIENT, SOCIAL, { business: "K",
    sector: "food", goals: "orders", tone: "warm", days: [] });
  const made = path.join(folder, "pieces", CLIENT, SOCIAL);
  mkdirSync(made, { recursive: true });
  writeFileSync(path.join(made, "p1.jpg"), readFileSync(path.join(
    import.meta.dirname, "..", "..", "..", "docs", "references",
    "owner-heroes", "owner-r1.jpg")));
  const ports = recordsPorts(rec, {
    makeSet: async () => ({ ok: true, pieces: [{ id: "p1",
      kind: "post" as const, platform: "instagram", day: "2026-12-28",
      files: ["p1.jpg"], standIn: false,
      caption: { en: "Bread", ar: "خبز" } }] }),
    senior: async () => ({ ok: true }), repair: keep, revise: keep,
    deliver: async () => ({ ok: true, ref: keepZip(CLIENT, ZIP),
      bytes: ZIP.length, sha256: createHash("sha256").update(ZIP)
        .digest("hex") }) } as never);
  const { markSocialPaid } = await import("../src/server/social-test-kit");
  const { paymentRecord } = await import("@payroll/marketing-signup");
  await markSocialPaid(rec, CLIENT, SOCIAL, paymentRecord(SOCIAL,
    { id: "evt_u", amountFils: 90000 }, new Date().toISOString()));
  await socialTick(rec, asSold(ports, 1), CLIENT)(new Date()
    .toISOString());
  // the zip, once the client said yes to the post
  await markPaid(w.kit, SOCIAL);
  const yes = await actOn(w.owner, CLIENT, SOCIAL, "p1",
    { kind: "approve" });
  if (!yes.ok) throw new Error(yes.message);
  await socialTick(rec, asSold(ports, 1), CLIENT)(new Date()
    .toISOString());
  await socialTick(rec, asSold(ports, 1), CLIENT)(new Date()
    .toISOString());
  await seed();
}, 180_000);

/** The film script, the delivered build, a logo idea, a study and a
 * post's file, as the job would have left them. */
async function seed() {
  const dir = mkdtempSync(path.join(folder, "film-"));
  const at = path.join(dir, CLIENT);
  mkdirSync(path.join(at, "motion"), { recursive: true });
  writeFileSync(path.join(at, "order.json"), JSON.stringify({
    jobNumber: w.job, motion: { motion: "film" }, filmScript: {
      id: `${w.job}-hero`, n: 1, text: "Shot 1: a loaf",
      approved: false } }));
  film = { MARKETING_ORDERS_DIR: dir };
  slot.__mubinScene = async () => ({ say: "x" });
  const f = loadFixture("website-build");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  const s = w.kit.ports.store;
  await createCited(s, CLIENT,
      { client: CLIENT, jobNumber: w.job,
    envelope: { ...base, client: CLIENT, version: 40,
      status: "signed-off", signOff: { by: "operations-manager",
        date: "2027-07-01" } }, body: f["body"] } as never);
  await s.create(CLIENT, "signup-order", { ...(await order(w.orderId)),
    id: LOGO, service: "logo-identity",
    orderedServices: ["logo-identity"] } as never);
  const r = serviceRecords()!;
  await r.put("logo-work", `${CLIENT}/${LOGO}`, { adjusted: 0, sets: [
    { set: 1, concepts: [{ id: "c1-1", name: "One",
      picture: { type: "image/png", base64: PNG } }] }] });
  await r.put("social-study", `${CLIENT}/${SOCIAL}`, { state: "done",
    handles: ["demo"], at: "t" });
  const post = JSON.parse(readFileSync(path.join(import.meta.dirname,
    "..", "..", "..", "packages", "contract", "tests", "fixtures",
    "marketing-product", "post.json"), "utf8"));
  const cal = loadFixture("content-calendar");
  const { release: _c, ...env } = cal["envelope"] as { release?: unknown };
  const doc = await createCited(s, CLIENT,
      { client: CLIENT,
    jobNumber: w.job, period: "2026-12-01-31d",
    envelope: { ...env, client: CLIENT, version: 2, status: "released",
      release: { by: "operations-manager", date: "2027-07-02",
        level: 0 } }, body: cal["body"] } as never);
  if (!doc.ok) throw new Error(doc.message);
  const made = await s.create(CLIENT, "post", { ...post, client: CLIENT,
    media: [AD_REF] } as never);
  if (!made.ok) throw new Error(made.message);
}
afterAll(async () => { await w?.kit.close(); });

const keep = async (_c: string, _o: string, p: never) => p;

async function order(id: string) {
  const g = await w.kit.ports.store.get(CLIENT, "signup-order", id);
  if (!g.ok) throw new Error(g.message);
  return g.record;
}
const paid = async (yes: boolean) => {
  for (const id of [w.orderId, SOCIAL, LOGO]) {
    await markPaid(w.kit, id, yes);
  }
};
const job = () => ({ params: Promise.resolve({ job: w.job }) });
const tile = async () => (await (await import(
  "../src/app/client/preview/[job]/tile/route")).GET(new NextRequest(
  `http://x/client/preview/${w.job}/tile?i=0`, { headers: {
    "x-preview-token": signPreviewLink(KEY, w.job, Date.now()) } }),
job())).status;
const tuner = async () => (await (await import(
  "../src/app/client/tune/[job]/route")).GET(new NextRequest(
  `http://x/client/tune/${w.job}`), job())).status;
const picture = async () => (await (await import(
  "../src/app/client/messages/piece/[order]/[piece]/route")).GET(
  new Request(`http://x/p/${SOCIAL}/p1`), { params: Promise.resolve(
    { order: SOCIAL, piece: "p1" }) })).status;

/** What each route gives: true when the made work came out. */
const ROUTES: Record<string, () => Promise<boolean>> = {
  "/client/documents": async () => {
    const v = await siteDocsOf(w.owner, CLIENT);
    return v !== null && !v.finishing;
  },
  "/client/preview/[job]/tile": async () => await tile() === 200,
  "/client/tune/[job]": async () => await tuner() === 200,
  "/client/month/[order]": async () => {
    const m = await monthOf(w.owner, CLIENT, SOCIAL);
    return m.ok && m.value.pieces.length > 0;
  },
  "the job page's film script": async () => {
    const c = await scriptCard(w.owner, CLIENT, w.job, film);
    return c.ok && c.value !== null;
  },
  "the job page's scene card": async () => {
    const c = await sceneCard(w.owner, CLIENT, w.job);
    return c.ok && c.value.open;
  },
  "/client/messages/download/[job]/[version]": async () =>
    (await zipOf(w.owner, CLIENT, SOCIAL, 1)).ok,
  "/client/logo/[order]": async () => {
    const v = await logoScreen(w.owner, CLIENT, LOGO);
    return v.ok && v.value.ideas.length > 0;
  },
  "/client/logo/[order]/idea/[id]": async () =>
    !!await ideaPicture(w.owner, CLIENT, LOGO, "c1-1"),
  "/client/study": async () => {
    const v = await studyOf(w.owner, SOCIAL);
    return v.ok && v.value !== undefined;
  },
  "/api/file/[client]/[...ref]": async () =>
    !await fileHeld(w.kit.ports.store, CLIENT, AD_REF),
  "/client/piece/[id]": async () => {
    const l = await w.kit.ports.store.list(CLIENT, "post", () => true);
    const id = l.ok ? l.records[0]!.record.id : "";
    return (await pieceShown(w.owner, CLIENT, id)).ok;
  },
  "/client/waiting's documents": async () => {
    const a = await asksOf(w.owner, CLIENT);
    return a.ok && a.value.some((x) => x.type === "document");
  },
  "/client/preview/[job]": async () => {
    const Page = (await import(
      "../src/app/client/preview/[job]/page")).default;
    // a held preview is the one sentence, not the viewer
    return Page(job()).then((x) => x.type !== Finishing, () => false);
  },
  "a post of the month": async () =>
    (await pieceOf(w.owner, CLIENT, SOCIAL, "p1")).ok,
  "/client/messages/piece/[order]/[piece]": async () =>
    await picture() === 200,
};

describe("made work of an unpaid order", () => {
  for (const [route, out] of Object.entries(ROUTES)) {
    it(`${route} gives it paid and nothing unpaid`, async () => {
      await paid(true);
      expect(await out(), "paid").toBe(true);
      await paid(false);
      expect(await out(), "unpaid").toBe(false);
    }, 60_000);
  }
});

// What was delivered stays with the client: the zip handed over.
const DELIVERED = "/client/messages/download/[job]/[version]";

describe("made work while a talk is open", () => {
  const at = "2026-12-05T09:00:00Z";
  beforeAll(async () => {
    await paid(true);
    const talk = marketingTalkOpen({ id: "talk-open", client: CLIENT,
      n: 1, channel: "consult", opener: "copywriter",
      to: "creative-director", askerTask: "a1", consultTask: "c1",
      question: "Which one?" }, at);
    const made = await w.kit.ports.store.create(CLIENT, "consult", talk);
    expect(made.ok, JSON.stringify(made)).toBe(true);
    ROUTES["/api/file/[client]/[...ref]"] = async () =>
      !await fileTalkShut(w.kit.ports.store, CLIENT, AD_REF);
  });
  for (const route of Object.keys(ROUTES)) {
    const gives = route === DELIVERED;
    it(`${route} ${gives ? "stays" : "waits"}`, async () => {
      expect(await ROUTES[route]!()).toBe(gives);
    }, 60_000);
  }

  it("takes no new choice either", async () => {
    expect(await actOn(w.owner, CLIENT, SOCIAL, "p1", { kind: "approve" }))
      .toMatchObject({ ok: false, code: "finishing" });
    expect(await logoDo(w.owner, CLIENT, LOGO,
      { kind: "pick", concept: "c1-1" })).toBe("finishing");
  });
});
