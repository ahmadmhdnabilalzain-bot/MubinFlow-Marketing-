// Blind viewers. Each model viewer is shown the mark once, with no
// brief, and says what name it reads, what sector, and three words
// for its feeling. Viewers run one after the other, apart.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ModelSession, RunLimits } from "@payroll/marketing-runner";
import { renderPng } from "@payroll/marketing-vector-kit";
import { z } from "zod";
import { normalise, same, words } from "./normalise";
import { worst, type Brief, type Check } from "./types";

export const VIEWER_SIZES = [256, 32] as const;
export const DEFAULT_LIMITS: RunLimits =
  { maxTurns: 6, maxSeconds: 120, maxCostMicros: 200_000 };

const SYSTEM = "You are a stranger to a brand. You are shown one logo, "
  + "once, with no brief. Look at it with `see_mark`, then call "
  + "`submit_reading` once. Say only what you see: the name you read "
  + "in it (empty if it shows no name), the business sector you take "
  + "it for, and three single words for the feeling it gives. Guess "
  + "freely, but do not invent a name you cannot see.";

const SCHEMA = { type: "object", additionalProperties: false,
  required: ["name", "sector", "feeling"], properties: {
    name: { type: "string" }, sector: { type: "string" },
    feeling: { type: "array", minItems: 3, maxItems: 3,
      items: { type: "string" } } } } as const;

const Reading = z.strictObject({ name: z.string().max(200),
  sector: z.string().max(200),
  feeling: z.array(z.string().max(60)).length(3) });
export type Reading = z.infer<typeof Reading>;

export type ViewerRun = {
  size: number; index: number; ok: boolean; error?: string;
  reading?: Reading; nameRead: boolean; sectorPlaced: boolean;
  feelingHits: number; model: string; seconds: number;
  costMicros: number;
};

/** Does a sector answer fit the brief's sector words? */
export function sectorFits(answer: string, b: Brief): boolean {
  const want = [b.sector, ...(b.sectorWords ?? [])].map(normalise);
  const got = words(answer);
  return want.some((w) => w.length > 0 && (normalise(answer) === w
    || got.includes(w)));
}

/** How many of the viewer's feeling words are the brief's. */
export function feelingHits(feel: string[], b: Brief): number {
  const want = new Set(b.feelings.map(normalise));
  return new Set(feel.map(normalise).filter((w) => want.has(w))).size;
}

type Opts = { session: ModelSession; model: string; limits: RunLimits;
  dir: string };

const TOOLS = [
  { name: "see_mark", description: "Shows the mark, once.",
    inputSchema: { type: "object", properties: {} } },
  { name: "submit_reading", description: "Submits your reading.",
    inputSchema: SCHEMA as never }];

/** The two tools: the mark shows once; one reading is taken. */
function desk(path: string) {
  let shown = false, got: unknown;
  return { reading: () => got,
    dispatch: async (name: string, input: unknown) => {
      if (name === "see_mark" && !shown) {
        shown = true;
        return { text: "Here is the mark.",
          images: [{ path, mediaType: "image/png" }] };
      }
      if (name === "submit_reading" && got === undefined && shown) {
        got = input; return { text: "Received.", images: [] };
      }
      return { text: "Refused.", images: [] };
    } };
}

async function view(svg: string, b: Brief, size: number, index: number,
  o: Opts): Promise<ViewerRun> {
  const path = join(o.dir, `mark-${size}-${index}.png`);
  writeFileSync(path, (await renderPng(svg, size, "#ffffff")).png);
  const d = desk(path), t0 = Date.now();
  const end = await o.session.run({ system: SYSTEM, model: o.model,
    limits: o.limits, first: "Look at the mark and give your reading.",
<<<<<<< HEAD
    native: [], signal: AbortSignal.timeout(o.limits.maxSeconds * 1000),
||||||| merged common ancestors
    native: [], signal: ctl.signal,
    emit: () => quiet.heard(), tools: TOOLS, dispatch: d.dispatch })
    .catch(() => ({ costMicros: 0 })).finally(() => quiet.done());
=======
    native: [], signal: new AbortController().signal,
>>>>>>> origin/claude/w-fourth-join
    emit: () => {}, tools: TOOLS, dispatch: d.dispatch })
    .catch(() => ({ costMicros: 0 }));
  return scored(d.reading(), b, size, index, o.model, t0,
    end.costMicros);
}

function scored(got: unknown, b: Brief, size: number, index: number,
  model: string, t0: number, cost: number): ViewerRun {
  const base = { size, index, model, costMicros: cost,
    seconds: (Date.now() - t0) / 1000 };
  const p = Reading.safeParse(got);
  if (!p.success) {
    return { ...base, ok: false, nameRead: false, sectorPlaced: false,
      feelingHits: 0, error: got === undefined
        ? "no reading was submitted" : "the reading was not the asked "
        + "shape" };
  }
  const r = p.data;
  return { ...base, ok: true, reading: r, nameRead: same(r.name, b.name),
    sectorPlaced: sectorFits(r.sector, b),
    feelingHits: feelingHits(r.feeling, b) };
}

export type Lines = { full: number; small: number; sector: number };

/** The pass line for n viewers: 4, 3 and 3 of 5 at the default. */
export function lines(n: number): Lines {
  return { full: Math.ceil(0.8 * n), small: Math.ceil(0.6 * n),
    sector: Math.ceil(0.6 * n) };
}

export async function runViewers(svg: string, b: Brief, session:
  ModelSession, model: string, n = 5, limits = DEFAULT_LIMITS):
  Promise<ViewerRun[]> {
  const dir = mkdtempSync(join(tmpdir(), "stranger-"));
  const out: ViewerRun[] = [];
  for (const size of VIEWER_SIZES) {
    for (let i = 0; i < n; i++) {
      out.push(await view(svg, b, size, i, { session, model, limits,
        dir }));
    }
  }
  return out;
}

export function viewersCheck(runs: ViewerRun[], b: Brief, n: number):
  Check {
  const need = lines(n);
  const at = (s: number) => runs.filter((r) => r.size === s);
  const full = at(256), small = at(32);
  const nf = full.filter((r) => r.nameRead).length;
  const ns = small.filter((r) => r.nameRead).length;
  const sec = full.filter((r) => r.sectorPlaced).length;
  const fails = [nf < need.full && `name read ${nf} of ${n} at full `
    + `size (need ${need.full})`, ns < need.small && `name read ${ns} `
    + `of ${n} at 32 px (need ${need.small})`, sec < need.sector
    && `sector placed ${sec} of ${n} (need ${need.sector})`]
    .filter((x): x is string => typeof x === "string");
  const feel = full.length ? full.reduce((s, r) => s + r.feelingHits, 0)
    / full.length : 0;
  return { id: "viewers", title: "Blind viewers",
    verdict: worst([fails.length ? "failed" : "passed"]),
    summary: fails.length ? fails.join("; ")
      : `name read ${nf}/${n} full and ${ns}/${n} at 32 px; sector `
      + `placed ${sec}/${n}`,
    evidence: { viewers: n, needed: need, nameFull: nf, name32: ns,
      sector: sec, feelingMeanHits: feel, intended: b.feelings,
      note: "feeling words are scored and reported, not gated", runs } };
}
