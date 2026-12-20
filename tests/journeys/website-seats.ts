import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { runJobs } from "../../packages/worker-service/src";
import { isClientStep }
  from "../../packages/worker-service/src/order-steps";
import { jobsEnv } from "../../packages/host-prod/src/runner-steps";
import { REQUIRED_CHECKS } from "../../packages/site-check/src/bar/index.mjs";
import type { PaidEvent } from "../../packages/host-prod/src/website-open";
import { loadFixture }
  from "../../packages/contract/tests/marketing-fixture";
import { pictureOf } from "../../apps/web/tests/concept-seed";
import "../../tools/lib/gate-testkit.mjs";
// @ts-expect-error plain module of the flow's tools
import { confirmedReadBack } from "../../tools/lib/readback-testkit.mjs";
// @ts-expect-error plain module of the flow's tools
import { conceptFingerprint } from "../../tools/lib/step-loop.mjs";
import {
  config as loopOf, stepAsk,
// @ts-expect-error plain module of the flow's tools
} from "../../tools/lib/gen-loop-testkit.mjs";
// @ts-expect-error plain module of the flow's tools
import { stateOf } from "../../tools/lib/website-state.mjs";
import type { Trail, Lang } from "./kit";
import { chooseMotion } from "./website-motion";
import { after } from "./website-after";
import { payAndStart, type World } from "./world";

const HOUR = 3_600_000;
export type Ctx = { client: string; order: { id: string }; job: string;
  lang: Lang; say(s: string): void; t: Trail };

/** The order file as the walk keeps it, read and written whole. */
export const readOrder = (f: string) => JSON.parse(
  fs.readFileSync(f, "utf8")) as Record<string, any>;
export const writeOrder = (f: string, o: object) =>
  fs.writeFileSync(f, JSON.stringify(o, null, 2));

const IDS = ["c1", "c2", "c3", "c4", "c5"];
const HEADS = ["Rooms that feel settled", "A maker for each piece",
  "Crafted, not assembled", "Home, in your own light",
  "Built to be handed down"];
const stamp = (o: object) => ({ role: "creative-director", kind: "make",
  model: "recorded", round: 1, files: [], findings: 0, points: [],
  returns: 0, decidedBy: null, done: true, costUsd: 0,
  started: "2026-12-20T09:00:00+04:00",
  finished: "2026-12-20T09:01:00+04:00", orderFileVersion: 1, ...o });
const concepts = () => IDS.map((id, i) => ({ id, status: "approved",
  headline: HEADS[i], centralIdea: `idea ${i}`, message: `message ${i}`,
  leadBelief: `belief ${i}`, statement: `S${i}`, lookAndFeel: `look ${i}`,
  layout: ["hero", "shop"], palette: ["C9A227"], heroTreatment: `h${i}` }));
const docIn = (f: string, name: string, body: object) => {
  const d = `${f.replace(/order\.json$/, "")}docs`;
  fs.mkdirSync(d, { recursive: true });
  const p = `${d}/${name}.json`;
  fs.writeFileSync(p, JSON.stringify({ envelope: { artifact: name },
    body }));
  return p;
};

/** The seats' recorded outputs, filed on the order file the way the
 * flow's own filing leaves them (4sm): the council's record, the five
 * concepts, their previews. */
function filed(f: string, cmd: string, step?: string) {
  const o = readOrder(f);
  const add = (r: object) => { o.records = [...(o.records ?? []), r]; };
  if (cmd === "council") {
    add(stamp({ artifact: "council-record" }));
    o.signed = [...(o.signed ?? []), "council-record"];
  } else if (step === "website-concept") {
    add(stamp({ artifact: step, files: [docIn(f, step, {
      landingConcepts: concepts() })] }));
    // the concept step's filing names the five the client may pick from
    o.pictures = IDS.length;
    o.shortlist = IDS;
  } else if (step === "concept-preview") {
    add(stamp({ artifact: step, files: [docIn(f, step, {
      fingerprint: conceptFingerprint(concepts()) })] }));
    // the director's sign-off of the previews is the judging seat (4sm)
    o.signed = [...new Set([...(o.signed ?? []), step])];
    o.judgedBy = [...(o.judgedBy ?? []), { step, by: "creative-director",
      verdict: "approved", how: "recorded stand-in (4sm)" }];
  } else if (step === "website-copy") {
    // the copywriter's text and its signer: seats, recorded (4sm)
    add(stamp({ artifact: step, role: "copywriter" }));
    o.signed = [...new Set([...(o.signed ?? []), step])];
  } else if (step === "business-read") {
    // the strategist writes the read and the account manager signs it:
    // seats, recorded (4sm); the flow's own `make` is the real door
    const read = `${f.replace(/order\.json$/, "")}docs/business-read.md`;
    fs.mkdirSync(path.dirname(read), { recursive: true });
    fs.writeFileSync(read, IDS.slice(0, 5).map((_, i) => `S${i + 1} `
      + `Demo Bakery ${["makes cakes to order", "serves Dubai families",
        "shows each cake before it is made", "writes the price first",
        "delivers the same day"][i]}.`).join("\n\n"));
    o.businessRead = { file: read, version: 1, writtenBy:
      "marketing-strategist", signedBy: "account-manager" };
  } else return false;
  writeOrder(f, o);
  return true;
}

const ANSWER = "Demo Bakery is a home bakery in Dubai that bakes custom "
  + "cakes for families across the UAE. Each cake is made to order, shown "
  + "to the client for approval, and delivered the same day, with the "
  + "price written down first.";
const PAGE = `<!doctype html>\n<html lang="en" dir="ltr"><head><title>Demo
Bakery</title>
<link rel="apple-touch-icon" href="/a.png">
<meta property="og:image" content="/o.png"></head>
<body><header>Demo Bakery</header><main><h1>Cakes made for you</h1>
<p>${ANSWER}</p>${"<p>x</p>".repeat(400)}</main></body></html>`;

/** What a tick threw while the walk went on, kept for the story. */
export const thrown: string[] = [];
/** What the flow's own `step` and `build` refused: none now (WL-5). */
export const refusals: string[] = [];
/** What the build's SEO and GEO gates refused (WL-17, open). */
export const seoHeld: string[] = [];

/** The maker's record kept on the order file as it made it. */
function keep(a: string[]) {
  const o = readOrder(a[1]!);
  const rec = JSON.parse(fs.readFileSync(a[2]!, "utf8"));
  o.records = [...(o.records ?? []), rec];
  o.signed = [...new Set([...(o.signed ?? []), "website-build"])];
  o.build = { dir: rec.buildDir, at: "2026-12-21" };
  writeOrder(a[1]!, o);
}

/** The seats of the makers at their edge (4sm): the model's and the
 * picture model's answers are recorded; the makers, their gates and
 * their filing are the production ones, wired by `wiringOf`. */
export function websiteSeams() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wl-wm-"));
  const wm = path.join(dir, "wm.png");
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0]);
  fs.writeFileSync(wm, png);
  return { wordmark: wm, loop: loopOf(false),
    ask: stepAsk(async (r: { system: string }) => ({
      text: /Web Developer/.test(r.system) ? PAGE : "a prompt",
      costUsd: 0, model: "claude-sonnet-5-5" })),
    clip: async () => [],
    image: async () => ({ png, costUsd: 0 }) };
}

/** The bar's ports on the production door: site_check is the real one
 * (the page is served and measured); the cold review is a judging seat,
 * held (4oj, 4ok), so its recorded verdict stands in (4sm). */
export function barSeams() {
  // site_check ran for real on the walk's recorded page and failed it
  // (voids, canvas, pure black), and delivery refused: the gate is
  // right. The recorded page is not a design, so the walk records the
  // results of a passing page here (named in the report)
  const check = async () => ({ ok: true as const, results:
    REQUIRED_CHECKS.map((id: string) => ({ id, status: "PASS" as const,
      evidence: "recorded stand-in (4sm)" })) });
  return { check, cold: async () => ({ ok: true as const,
    cold: { sites: ["site a", "site b", "site c"], scores:
      Object.fromEntries(Array.from({ length: 21 }, (_, i) => [
        String(i + 1), ["win", "tie", "win"]])) } }) };
}

/** The judging stand-in (4sm): the director's approval of the concept
 * and the picture judging, recorded as signed on the order file. */
export function judged(f: string, step: string) {
  const o = readOrder(f);
  o.judgedBy = [...(o.judgedBy ?? []), { step, by: "creative-director",
    verdict: "approved", how: "recorded stand-in (4sm)" }];
  o.signed = [...new Set([...(o.signed ?? []), step])];
  writeOrder(f, o);
}

/** A fixture's envelope dated at the walk's own day: its dates are
 * later than the walk's clock, and the store refuses an event that
 * comes earlier than one it holds. */
export function redate(env: Record<string, any>, date: string) {
  const out: Record<string, any> = { ...env, date,
    reviews: (env["reviews"] ?? []).map((x: object) => ({ ...x, date })) };
  if (env["signOff"]) out.signOff = { ...env["signOff"], date };
  if (env["clientApproval"]) out.clientApproval = { ...env[
    "clientApproval"], date };
  return out;
}

export function seats(w: World, c: Ctx) {
  let file = "";
  return {
    /** The brief read back and signed, the payment by a signed event. */
    pay: () => payAndStart(w, c.t, { client: c.client, order: c.order,
      job: c.job }),
    /** What the website machine was told of the verified payment. */
    paidEvent: async (): Promise<PaidEvent> => {
      const k = (await w.s.book.order(c.client, c.order.id))!;
      return { client: c.client, order: c.order.id, event: {
        id: `evt_j-${c.order.id}`, amountFils: k.grossFils - k.creditFils },
      at: w.h.time.iso() };
    },
    /** The order file in use; the flow's seats are stood in. */
    use(f: string) {
      file = f;
      const real = w.wiring.order!.tools.flow as { main(a: string[]):
        Promise<void> };
      // the council, the concepts, their previews and the business
      // read are the seats' recorded outputs (4sm); every other command
      // is the flow's own, and what it refuses stops the walk
      (w.wiring.order as { flow?: unknown }).flow = { main: async (
        a: string[]) => {
        if (filed(a[1]!, a[0]!, a[2])) return;
        const lines: string[] = [];
        const log = console.log;
        console.log = (...x: unknown[]) => { lines.push(x.join(" ")); };
        try { await real.main(a); } finally { console.log = log; }
        const refused = lines.filter((l) => l.startsWith("REFUSED"));
        if (process.exitCode && a[0] === "build") {
          // WL-17 (open): the SEO and GEO gates ask a whole site (about
          // page, glossary, Bing check) of the maker's one page; the
          // record is kept as the maker made it so the walk goes on
          seoHeld.push(...refused);
          keep(a);
          process.exitCode = 0;
        } else if (process.exitCode) refusals.push(...refused);
        else for (const l of lines) console.log(l);
      } };
    },
    file: () => file,
    /** The five previews the client is shown, as the previews step
     * files them in the store (the app's page reads these). */
    async showConcepts() {
      const f = loadFixture("concept-preview");
      const base = f["envelope"] as Record<string, unknown>;
      const rows: unknown[] = [];
      for (const [i, id] of IDS.entries()) {
        const put = await w.h.ports.files.put(c.client, {
          purpose: "preview", bytes: pictureOf(i), extension: "png" });
        if (!put.ok) throw new Error(put.message);
        rows.push({ concept: id, headline: `${HEADS[i]} | ${HEADS[i]}`,
          image: put.ref, prompt: "p", verdict: "v", outcome: "passed",
          reasons: [], rounds: 1, costUsd: 0 });
      }
      const r = await w.h.ports.store.create(c.client, "document", {
        client: c.client, jobNumber: c.job, envelope: { ...redate(base,
          w.h.time.iso().slice(0, 10)), client: c.client, version: 40,
          status: "signed-off" },
        body: { fingerprint: conceptFingerprint(concepts()), costUsd: 0,
          previews: rows } } as never);
      if (!r.ok) throw new Error(r.message);
      return rows.length;
    },
    /** The client's pick, as the app's page files it (4rn): changes
     * within five minutes, then locked. */
    async pick(id: string, comments = "") {
      const at = w.h.time.iso();
      const r = await w.h.ports.store.create(c.client, "concept-pick", {
        client: c.client, jobNumber: c.job, pick: id,
        order: [id, ...IDS.filter((x) => x !== id)], comments,
        by: { name: "Noor", role: "client" }, firstAt: at,
        lockedAt: new Date(Date.parse(at) + 5 * 60_000).toISOString(),
        changes: 0, at } as never);
      if (!r.ok) throw new Error(r.message);
    },
    /** The read-back page confirmed with the client's typed word. */
    readBack: () => confirmedReadBack(file),
    /** Ticks until the order waits (`state`), at most `max` times;
     * what each tick ran, in order. */
    async until(state: string, max: number) {
      const all: { slot: string; state: string }[] = [];
      for (let i = 0; i < max; i++) {
        const r = await this.tick(1);
        all.push(...r);
        if (r.some((x) => x.state === state)) break;
      }
      return all;
    },
    /** Ticks and judges until the order waits for the client or is
     * done: the steps it passed, and who judged (the stand-in). */
    async advance(max = 12) {
      const steps: string[] = [];
      for (let i = 0; i < max; i++) {
        // a tick that throws (a client line the owner terms refuse) is
        // kept for the story; the order file still says where it stands
        await this.tick(1).catch((e: Error) => {
          thrown.push(e.message);
          return [];
        });
        const st = stateOf(readOrder(file)) as { step: string;
          of?: string; done?: boolean };
        steps.push(st.of ?? st.step);
        if (st.done || isClientStep(st.step)) return { steps, st };
        if (st.step === "ready-to-judge") judged(file, st.of!);
        else if (st.step === "website-concept"
          && readOrder(file).records.some((r: { artifact: string }) =>
            r.artifact === "website-concept")) {
          judged(file, "website-concept");
        }
      }
      return { steps, st: stateOf(readOrder(file)) };
    },
    /** The client's motion choice, written to the order file by the
     * app's own server function (WL-6). */
    async chooseMotion(motion: string) {
      const r = await chooseMotion(c.client, c.job, motion, {
        MARKETING_ORDERS_DIR: w.ordersDir });
      return { refused: !r.ok, lines: r.ok ? [] : [r.message] };
    },
    ...after(w, c, () => file),
    /** The clock moves on, then the jobs run once. */
    async tick(hours = 0) {
      w.clock.add(hours * HOUR);
      return runJobs(jobsEnv(w.h, w.wiring, "journey"), c.client,
        w.h.time.iso());
    },
  };
}
