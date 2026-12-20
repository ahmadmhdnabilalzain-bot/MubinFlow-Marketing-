// The stand-ins of the website launch walk (LEDGER 4sm): the seats and
// makers that need a live model answer from recorded outputs; every
// gate, the order file, the port, the queue and the store are the
// production ones. Nothing is paid and nothing leaves the machine.
import fs from "node:fs";
import { runJobs } from "../../packages/worker-service/src";
import { jobsEnv } from "../../packages/host-prod/src/runner-steps";
import { websiteOrders } from "../../packages/host-prod/src/runner-orders";
import type { PaidEvent } from "../../packages/host-prod/src/website-open";
// @ts-expect-error plain module of the flow's tools
import "../../tools/lib/gate-testkit.mjs";
// @ts-expect-error plain module of the flow's tools
import { confirmedReadBack } from "../../tools/lib/readback-testkit.mjs";
// @ts-expect-error plain module of the flow's tools
import { conceptFingerprint } from "../../tools/lib/step-loop.mjs";
// @ts-expect-error plain module of the flow's tools
import { makersFor } from "../../tools/lib/website-makers.mjs";
// @ts-expect-error plain module of the flow's tools
import { config as loopOf, stepAsk } from "../../tools/lib/gen-loop-testkit.mjs";
import os from "node:os";
import path from "node:path";
import { pictureOf } from "../../apps/web/tests/concept-seed";
// @ts-expect-error plain module of the flow's tools
import { stateOf } from "../../tools/lib/website-state.mjs";
import { isClientStep } from "../../packages/worker-service/src/order-steps";
import type { Trail, Lang } from "./kit";
import { payAndStart, type World } from "./world";
import { loadFixture } from "../../packages/contract/tests/marketing-fixture";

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
  } else if (cmd === "step") {
    // the flow's own filing of a maker's record (its gates are the
    // flow's: the maker's record is kept as the maker made it)
    add(JSON.parse(fs.readFileSync(step!, "utf8")));
  } else return false;
  writeOrder(f, o);
  return true;
}

/** The makers over recorded model and picture answers: the real
 * makers, their seams stood in (nothing is asked, nothing spent). */
function makers() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "wl-wm-"));
  const wm = path.join(dir, "wm.png");
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0, 0]);
  fs.writeFileSync(wm, png);
  return makersFor({ live: true, wordmark: wm, loop: loopOf(false),
    ask: stepAsk(async () => ({ text: "a prompt", costUsd: 0,
      model: "claude-sonnet-5-5" })),
    image: async () => ({ png, costUsd: 0 }) });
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
        await real.main(a);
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
        client: c.client, jobNumber: c.job, envelope: { ...base,
          client: c.client, version: 40, status: "signed-off" },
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
        const r = await this.tick(1);
        if (process.env["WL_DEBUG"]) {
          const port = websiteOrders(w.h, w.wiring.order as never);
          const ids = await port.orders(c.client);
          const stt = await port.state(c.client, ids[0]!);
          process.stdout.write(`\nTICK ${JSON.stringify(
            r.filter((x) => /order/.test(x.job)))} ${JSON.stringify(
            await port.maySpend(c.client, ids[0]!, stt.step))} ${
            JSON.stringify(await port.run(c.client, ids[0]!, stt.step,
              w.h.time.iso())).slice(0, 600)}`);
        }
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
    /** The clock moves on, then the jobs run once. */
    async tick(hours = 0) {
      w.clock.add(hours * HOUR);
      return runJobs(jobsEnv(w.h, w.wiring, "journey"), c.client,
        w.h.time.iso());
    },
  };
}
