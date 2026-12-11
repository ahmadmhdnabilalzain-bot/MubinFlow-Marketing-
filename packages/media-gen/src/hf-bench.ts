// The bench for blind tests: job sheets and a list of models in, files
// under names that do not show the model, one page that lays them side
// by side for a judge, and a separate key file. It prints the cost
// first and stops above a ceiling. It makes nothing unless `live`.
import { randomBytes } from "node:crypto";
import { relative, resolve, isAbsolute } from "node:path";
import type { MarketingMediaRequest } from "@payroll/marketing/marketing";
import { higgsfield } from "./higgsfield";
import { HIGGSFIELD_PRICES } from "./prices-higgsfield";
import { Sheet } from "./sheet";
import type { Ceilings, CallContext, Http } from "./types";

/** One job to try on every model. */
export type BenchJob = {
  id: string; kind: "image" | "video"; prompt: string;
  width: number; height: number; seconds?: number; seed?: number;
  references?: { mime: string; data: string; role?: string }[];
};
export type BenchPlanRow = { job: string; model: string;
  micros: number; basis: "estimate" | "floor" | "refused"; note?: string };
export type BenchMade = { token: string; job: string; model: string;
  micros: number; requestId?: string; ext: string; kind: string };

const request = (j: BenchJob, model: string): MarketingMediaRequest => ({
  piece: "00000000-0000-4000-8000-00000000be01", step: "generate",
  stepId: `bench-${j.id}`, component: "bench", kind: j.kind, provider:
  "higgsfield", model, requestSheet: "bench",
  asked: { width: j.width, height: j.height, format: j.kind === "image"
    ? "png" : "mp4", ...(j.seconds ? { lengthSeconds: j.seconds } : {}) },
} as MarketingMediaRequest);

const sheetOf = (j: BenchJob): Sheet => Sheet.parse({ sheet: 1,
  kind: j.kind, prompt: j.prompt, ...(j.seed === undefined ? {}
    : { seed: j.seed }),
  ...(j.references?.length ? { references: j.references.map((r) => ({
    file: "bench/reference.png", ...(r.role ? { role: r.role } : {}) })) }
    : {}) });

/** What each (job, model) would cost: the estimate where the host's
 * multiple allows one, else the starting rate, else refused. */
export function planBench(jobs: BenchJob[], models: string[],
  ceilings: Ceilings): BenchPlanRow[] {
  const rows: BenchPlanRow[] = [];
  for (const j of jobs) {
    for (const m of models) {
      const e = higgsfield.estimate(request(j, m), sheetOf(j),
        j.references?.length ?? 0, { delivery: "inline", ceilings });
      if (e.ok) { rows.push({ job: j.id, model: m, micros: e.estimate,
        basis: "estimate" }); continue; }
      const f = HIGGSFIELD_PRICES.rows[m];
      const q = j.kind === "video" ? Math.ceil(j.seconds ?? 0) : 1;
      const floor = f?.floor === true && e.message.includes("multiple");
      rows.push({ job: j.id, model: m, note: e.message,
        micros: floor ? f.micros * q : 0,
        basis: floor ? "floor" : "refused" });
    }
  }
  return rows;
}

/** The total, and whether it passes the ceiling (in micros). */
export const planTotal = (rows: BenchPlanRow[]) =>
  rows.reduce((n, r) => n + r.micros, 0);

/** A path under the repository is refused: the files are not kept there. */
export function outsideRepo(repo: string, out: string): boolean {
  const r = relative(resolve(repo), resolve(out));
  return r.startsWith("..") || isAbsolute(r);
}

export type BenchEnv = {
  /** A bench call with no ticket from the gate is not made. */
  firstShot: import("./first-shot").FirstShotGate; key: string;
  http: Http; ceilings: Ceilings;
  sleep: (ms: number) => Promise<void>; timeoutMs: number };

/** Makes each (job, model) once, in order, stopping before a call
 * that would pass the ceiling. Never retries. */
export async function runBench(jobs: BenchJob[], models: string[],
  env: BenchEnv, ceilingMicros: number,
  save: (token: string, ext: string, bytes: Uint8Array) => Promise<void>) {
  const made: BenchMade[] = [], stopped: string[] = [];
  let spent = 0;
  for (const j of jobs) {
    for (const m of models) {
      const floor = planBench([j], [m], env.ceilings)[0]!;
      if (floor.basis === "refused") { stopped.push(`${j.id}/${m}: ${
        floor.note}`); continue; }
      if (spent + floor.micros > ceilingMicros) {
        stopped.push(`${j.id}/${m}: the ceiling would be passed`);
        continue;
      }
      const adm = await env.firstShot.admit("bench", { piece: "bench",
        asset: `bench-${j.id}`, agent: "operator", service: "bench",
        kind: j.kind === "video" ? "film-from-words" : "picture",
        provider: "higgsfield", model: m, prompt: j.prompt,
        size: `${j.width}x${j.height}`, references: [],
        confirmed: ["brief", "colours", "words", "sizes", "rights"] });
      const pass = adm.ok ? env.firstShot.consume("bench",
        { provider: "higgsfield", asset: `bench-${j.id}` })
        : { ok: false as const, message: adm.message };
      if (!pass.ok) { stopped.push(`${j.id}/${m}: ${pass.message}`);
        continue; }
      const g = await higgsfield.generate(ctx(env, j), request(j, m),
        sheetOf(j));
      if (!g.ok) { stopped.push(`${j.id}/${m}: ${g.message}${
        g.charged ? " (charged)" : ""}`);
      if (g.charged) spent += g.charged.cost; continue; }
      const token = randomBytes(6).toString("hex");
      await save(token, g.made.extension, g.made.bytes);
      spent += g.made.cost;
      made.push({ token, job: j.id, model: m, micros: g.made.cost,
        ext: g.made.extension, kind: j.kind,
        ...(g.made.providerRequestId ? { requestId:
          g.made.providerRequestId } : {}) });
    }
  }
  return { made, stopped, spent };
}

const ctx = (e: BenchEnv, j: BenchJob): CallContext => ({ client: "bench",
  key: e.key, http: e.http, timeoutMs: e.timeoutMs, filmDelivery: "inline",
  sleep: e.sleep, ceilings: e.ceilings,
  references: (j.references ?? []).map((r) => ({ mime: r.mime,
    data: r.data })) });
