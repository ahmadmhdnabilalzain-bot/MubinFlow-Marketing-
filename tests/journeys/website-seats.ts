import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { runJobs } from "../../packages/worker-service/src";
import { isClientStep }
  from "../../packages/worker-service/src/order-steps";
import { jobsEnv } from "../../packages/host-prod/src/runner-steps";
import type { PaidEvent } from "../../packages/host-prod/src/website-open";
import { loadFixture }
  from "../../packages/contract/tests/marketing-fixture";
import { pictureOf } from "../../apps/web/tests/concept-seed";
import "../../tools/lib/gate-testkit.mjs";
// @ts-expect-error plain module of the flow's tools
import { confirmedReadBack } from "../../tools/lib/readback-testkit.mjs";
// @ts-expect-error plain module of the flow's tools
import { conceptFingerprint } from "../../tools/lib/step-loop.mjs";
// @ts-expect-error plain module of the flow's tools
import { makersFor } from "../../tools/lib/website-makers.mjs";
import {
  config as loopOf, stepAsk,
// @ts-expect-error plain module of the flow's tools
} from "../../tools/lib/gen-loop-testkit.mjs";
import {
  motion as moveMotion,
// @ts-expect-error plain module of the flow's tools
} from "../../tools/lib/visual-flow-moves.mjs";
// @ts-expect-error plain module of the flow's tools
import { stateOf } from "../../tools/lib/website-state.mjs";
import type { Trail, Lang } from "./kit";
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

/** One flow command, its output caught; a refusal is not thrown. */
async function tryReal(flow: { main(a: string[]): Promise<void> },
  a: string[]) {
  const lines: string[] = [];
  const log = console.log;
  console.log = (...x: unknown[]) => { lines.push(x.join(" ")); };
  process.exitCode = 0;
  try { await flow.main(a); } catch (e) {
    // a hold that throws is a refusal the job would retry and give up on
    lines.push(`REFUSED (thrown) ${(e as Error).message}`);
    process.exitCode = 1;
  } finally { console.log = log; }
  const refused = process.exitCode !== 0;
  process.exitCode = 0;
  return { refused, lines };
}
/** What a tick threw while the walk went on, kept for the story. */
export const thrown: string[] = [];
/** What the flow's own `step` and `build` refused, kept for the story. */
export const refusals: string[] = [];

/** The maker's record kept on the order file as it made it. */
function keep(a: string[]) {
  const o = readOrder(a[1]!);
  const rec = JSON.parse(fs.readFileSync(a[2]!, "utf8"));
  o.records = [...(o.records ?? []), rec];
  if (a[0] === "build") {
    o.signed = [...new Set([...(o.signed ?? []), "website-build"])];
    o.build = { dir: rec.buildDir, at: "2026-12-21" };
  }
  writeOrder(a[1]!, o);
}

/** The makers over recorded model and picture answers: the real
 * makers, their seams stood in (nothing is asked, nothing spent). */
function makers() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wl-wm-"));
  const wm = path.join(dir, "wm.png");
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0]);
  fs.writeFileSync(wm, png);
  const set = makersFor({ live: true, wordmark: wm, loop: loopOf(false),
    ask: stepAsk(async (r: { system: string }) => ({
      text: /Web Developer/.test(r.system) ? PAGE : "a prompt",
      costUsd: 0, model: "claude-sonnet-5-5" })),
    clip: async () => [],
    image: async () => ({ png, costUsd: 0 }) });
  // the motion seat has no key on the production door (a named gap,
  // WL-7): its recorded output stands in so the walk can go on
  set["website-motion"] = async () => ({ records: [stamp({
    artifact: "website-motion", files: [], note: "recorded stand-in: a "
    + "static site holds no film" })] });
  return set;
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
      (w.wiring.order as { makers?: unknown }).makers = makers();
      (w.wiring.order as { flow?: unknown }).flow = { main: async (
        a: string[]) => {
        if (filed(a[1]!, a[0]!, a[2])) return;
        // the flow's own filing first: what it refuses is kept for the
        // story, and the maker's record is then kept as the maker made
        // it (the recorded stand-in of the filing, 4sm)
        const r = await tryReal(real, a);
        if (!r.refused) return;
        refusals.push(...r.lines.filter((l) => l.startsWith("REFUSED")));
        keep(a);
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
    /** The client's motion choice: no screen or bridge carries it
     * into the order file (WL-6), so the flow's own `motion` move is
     * run with the choice the client would make. */
    async chooseMotion(motion: string) {
      const rec = path.join(path.dirname(file), "motion-choice.json");
      fs.writeFileSync(rec, JSON.stringify({ motion,
        by: { name: "Noor", role: "client" },
        at: w.h.time.iso() }));
      // the flow's `main` refuses this move while the judging hold
      // stands (its reference check), so the move's own function runs
      return tryReal({ main: async (a) => moveMotion(a[1]!, a[2]!) },
        ["motion", file, rec]);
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
