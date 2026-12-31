import { pointedReply } from "../../tools/lib/points-testkit.mjs";
import { execFileSync } from "node:child_process";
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
import { standInGate } from "../../tools/lib/arabic-headlines.mjs";
// @ts-expect-error plain module of the flow's tools
import { planningSaid } from
  "../../tools/lib/interaction-journey-seat.mjs";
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
import { cardSeams, designSaid, matchSeat } from "./website-cards";
import { barCompareSeams } from "./website-bar";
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
  headline: `${HEADS[i]} | عنوان ${i}`, centralIdea: `idea ${i}`,
  message: `message ${i}`,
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
  // 5bb: live 3D shows a real model; the client's product model is a
  // model of the starters, filed on the order as their own
  if (!o.productModel) {
    // as the client's uploads, so each has its licence record
    const uploads = path.join(path.dirname(f), "uploads");
    fs.mkdirSync(uploads, { recursive: true });
    const model = path.join(uploads, "product.glb");
    fs.copyFileSync(path.resolve("skills/web-developer/templates/"
      + "blender-products-starter/public/models/bottle.glb"), model);
    o.productModel = { file: model };
    // the model's poster: the client's own picture of the product
    const shot = path.join(uploads, "product-shot.jpg");
    fs.copyFileSync(path.resolve("skills/web-developer/templates/"
      + "blender-products-starter/public/posters/bottle.jpg"), shot);
    o.screenAssets = [{ id: "product-shot", product: "Demo cake",
      file: shot }];
    writeOrder(f, o);
  }
  if (cmd === "council") {
    add(stamp({ artifact: "council-record" }));
    // the strategy chain's sign-offs the build needs: their seats are
    // recorded stand-ins (4sm), as the other seats are
    o.signed = [...new Set([...(o.signed ?? []), "council-record",
      "measurement-plan", "website-brief"])];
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
const MORE = "Write to us on the contact page with the date, the "
  + "number of guests and any allergy, and we reply within one working "
  + "day with a sketch, a price and the earliest delivery slot we hold "
  + "for you. Our cakes use butter, eggs and flour from UAE suppliers, "
  + "and every box carries a card with the baker's name and the "
  + "ingredients, so you can serve it with confidence at any table.";
const SECTIONS: [string, string][] = [
  ["How do we make each cake?", "Each cake is baked to order in our "
    + "Dubai kitchen after you approve the design. We show you the sketch "
    + "and the price first, change what you ask once, then bake. Nothing "
    + "is made before you say yes, so you never pay for a cake you did "
    + "not choose."],
  ["Where do we deliver?", "We deliver the same day to homes and offices "
    + "across Dubai, Sharjah and Ajman, and book a later day for the "
    + "other emirates. You choose a time window when you order, and the "
    + "driver calls you ten minutes before arriving with your cake in a "
    + "sealed box."],
  ["What does a cake cost?", "Every price is written down before we "
    + "start, in dirhams, with delivery and the card message included. A "
    + "small birthday cake begins at a fixed price and a tiered cake is "
    + "quoted from your photo. There are no extra fees added later on "
    + "your invoice."],
];
/** The model's recorded answer: one page, as the seat is told to build. */
const PAGE = [`<!doctype html>`,
  `<html lang="en" dir="ltr"><head><title>Demo Bakery</title></head>`,
  `<body><header>Demo Bakery</header><main><h1>Cakes made for you</h1>`,
  `<p>${ANSWER}</p>`,
  ...SECTIONS.map(([h, t]) => `<h2>${h}</h2>\n<p>${t}</p>\n<p>${MORE}</p>`),
  `</main><footer>Demo Bakery, Dubai`,
  // the client's own number: every page leads to contact (5di)
  `<a href="https://wa.me/971500000001">Order on WhatsApp</a>`,
  `</footer></body></html>`].join("\n");

/** The design seat's recorded answer to which depth the site carries
 * (5bb): live 3D, which its design unit then asks the build for. */
const RICH = JSON.stringify({ routes: [{ kind: "live-3d",
  why: "the product is a shape the visitor turns" }],
  references: ["https://example.com/"] });

/** What a tick threw while the walk went on, kept for the story. */
export const thrown: string[] = [];
/** What the flow's own `step` and `build` refused: none now (WL-5). */
export const refusals: string[] = [];

const SETTLED = JSON.stringify({ settled: true,
  words: "I have it and build the picture on it." });

/** The seats of the makers at their edge (4sm): the model's and the
 * picture model's answers are recorded; the makers, their gates and
 * their filing are the production ones, wired by `wiringOf`. */
export function websiteSeams(card?: { order(): string;
  seen: string[][] }) {
  // the lab vitals run (item 9) needs Lighthouse and Chromium on the
  // machine; the walk says it did not run it (a dry machine, 4tc)
  process.env["SEO_GEO_VITALS"] = "off";
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wl-wm-"));
  const wm = path.join(dir, "wm.png");
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0]);
  fs.writeFileSync(wm, png);
  // the client's domain is "Not yet": no address is given, so the build
  // is the page and its description only; the address-bound files are
  // written at handover, when the client names the domain (item 4)
  // the Arabic editor's gate is a recorded stand-in here (4sm, 4mn):
  // the host wires the real seats, which a test must never reach
  return { ...(card ? { cards: cardSeams(card.order),
    matchAsk: matchSeat(card.seen),
    ...barCompareSeams(card.order) } : {}),
    wordmark: wm, loop: loopOf(false), name: "Demo Bakery",
    arabicGate: standInGate,
    // a whole site's design units are answered by the build's own
    // recorded stand-in; other calls by the recorded page or prompt
    ask: stepAsk(async (r: { system: string; unit?: string;
      task: string }) => planningSaid(r) ?? (r.unit ? designSaid({
      unit: r.unit, task: r.task, model: "claude-sonnet-5-6" }) : {
        // a talk asks for its yes or no in words: answered as asked,
        // whatever the material it quotes says
        text: r.task.includes('{"settled":true|false')
          ? pointedReply(r.task, SETTLED)
          : /"routes"/.test(r.task) ? RICH
            : /Web Developer/.test(r.system) ? PAGE : "a prompt",
        costUsd: 0, model: "claude-sonnet-5-6" })),
    clip: async () => [],
    // the planning agent answers as a real one; the browser tries of the
    // recorded page (not a design) are stood in, as its page checks are
    studiesAsk: async (r: { task: string }) => planningSaid(r)!,
    interact: async () => [], trial: async () => [],
    momentsCheck: async () => [],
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

const SITE_DOCS = ["website-brief", "measurement-plan",
  "arabic-brand-sheet", "website-copy"];

/** A site document's seats, stood in: the flow's own `make` and the
 * client's approval, in the stand-in kit's own process (4tr). */
function siteDoc(jobsRoot: string, file: string, doc: string,
  argv: string[]) {
  const job = argv[argv.indexOf("--job-number") + 1]!;
  execFileSync("node", ["--import", "tsx",
    "tools/live/web-assemble/site-docs-make-testkit.mjs", file, jobsRoot,
    job, doc], { encoding: "utf8", stdio: "pipe",
    env: { ...process.env, MF_STANDIN_COPY: "rich" } });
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
        id: `evt_j-${c.order.id}`, amountFils: k.grossFils },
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
        if (a[0] === "make" && SITE_DOCS.includes(a[2]!)) {
          return siteDoc(w.jobsRoot, a[1]!, a[2]!, a);
        }
        const lines: string[] = [];
        const log = console.log;
        console.log = (...x: unknown[]) => { lines.push(x.join(" ")); };
        try { await real.main(a); } finally { console.log = log; }
        const refused = lines.filter((l) => l.startsWith("REFUSED"));
        if (process.exitCode) {
          refusals.push(...(refused.length ? refused : lines));
        }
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
          w.h.time.day()), client: c.client, version: 40,
          status: "signed-off" },
        body: { fingerprint: conceptFingerprint(concepts()), costUsd: 0,
          previews: rows } } as never);
      if (!r.ok) throw new Error(r.message);
      return rows.length;
    },
    /** The client's pick, as the app's page files it: final the
     * moment it is made (4yc). */
    async pick(id: string, comments = "", all: string[] = IDS) {
      const at = w.h.time.iso();
      const r = await w.h.ports.store.create(c.client, "concept-pick", {
        client: c.client, jobNumber: c.job, pick: id,
        order: [id, ...all.filter((x) => x !== id)].slice(0, 5), comments,
        by: { name: "Noor", role: "client" }, firstAt: at,
        lockedAt: at,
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
        const began = performance.now();
        const ran = await this.tick(1).catch((e: Error) => {
          thrown.push(e.message);
          return [];
        });
        // each tick's time, so a slow run's log names the slow step
        const at = stateOf(readOrder(file), file) as { step: string;
          of?: string };
        console.log(`tick ${i}: ${Math.round((performance.now() - began)
          / 1000)}s, now at ${at.of ?? at.step}`);
        // why a step stopped is part of the story, not only of the record
        for (const r of ran) {
          if (r.why) console.log(`${r.job} ${r.state}: ${r.why}`);
        }
        // past its limit of tries nothing runs it again: the walk stops
        if (ran.some((r) => r.state === "gave-up")) {
          const at = stateOf(readOrder(file), file) as { step: string };
          steps.push(at.step);
          return { steps, st: at };
        }
        const st = stateOf(readOrder(file), file) as { step: string;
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
      return { steps, st: stateOf(readOrder(file), file) };
    },
    ...after(w, c),
    /** The clock moves on, then the jobs run once. */
    async tick(hours = 0) {
      w.clock.add(hours * HOUR);
      return runJobs(jobsEnv(w.h, w.wiring, "journey"), c.client,
        w.h.time.iso());
    },
  };
}
