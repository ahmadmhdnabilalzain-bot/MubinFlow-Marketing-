// What the proofs share: a run folder outside the repository, a
// made-up client's decisions file, and a scripted stand-in for the
// model that goes through the real runner and the real tool host.
import "../../../tools/lib/gen-loop-open-testkit.mjs";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { MarketingTask } from "@payroll/contract";
import type { MarketingClock } from "@payroll/marketing/marketing";
import type { ModelSession } from "@payroll/marketing-runner";
import { scriptOf } from
  "../../marketing/tests/marketing/services/m2a-kit";
import { marketingFixture } from "@payroll/marketing/marketing";
import { withUsed } from
  "../../marketing/tests/marketing/services/used-kit";
import type { Decisions } from "../src/decisions";

const REPO = path.resolve(path.dirname(fileURLToPath(
  import.meta.url)), "../../..");

export const ROOT = REPO;
export const CLIENT = "demo-bakery";

export const tempRun = () =>
  mkdtempSync(path.join(tmpdir(), "pilot-test-"));

/** The real time of day, on a day inside the made-up period: moved by
 * whole days, so that two processes agree and no test depends on
 * today's date. */
export function pinnedClock(start = "2026-12-07T09:00:00.000Z"):
MarketingClock {
  const day = 86_400_000;
  const off = Math.round((Date.parse(start) - Date.now()) / day) * day;
  const at = (more = 0) => new Date(Date.now() + off + more);
  return { now: async () => ({ ok: true, instant: at().toISOString() }),
    localDate: async () => ({ ok: true,
      date: at(4 * 3_600_000).toISOString().slice(0, 10) }) };
}

type Dispatch = { dispatch: (n: string, i: unknown) =>
  Promise<{ text: string }> };

/** The sums the client entered, which are ceilings; none: null. */
async function ceilings(r: Dispatch) {
  const q = await r.dispatch("intake_read", { part: "budgets" });
  const j = JSON.parse(q.text.split("\n")[1] ?? "{}");
  const list = j.output?.intake?.budgets ?? [];
  return (list.at(-1)?.budgets ?? null) as
    { contentCreating: string; boostingAndOthers: string } | null;
}

/** The operator's cost table with every demonstration figure entered as
 * the operator's own: for a real client a test prices. */
export function operatorCosts() {
  const t = marketingFixture("cost-table") as { rows: { parts:
    { basis: string; source: string }[] }[]; works?: { parts:
    { basis: string; source: string }[] }[] };
  for (const r of [...t.rows, ...(t.works ?? [])]) {
    for (const p of r.parts) {
      if (p.basis === "demonstration") {
        p.basis = "setting"; p.source = "Entered by the test operator";
      }
    }
  }
  return t as never;
}

type Plan = { declares?: unknown; routes?: unknown; steps?: unknown;
  piece?: { kind?: string } };

/** The stand-in's still plan is our designer's; where the calendar says
 * the slot is generated, it plans the generation, as the sample does. */
async function generatedStill(r: Dispatch, client: string, key: string,
  body: Plan) {
  const q = await r.dispatch("artifact_read", { client,
    artifact: "content-calendar",
    part: { kind: "sections", names: ["postContent"] } });
  const rows = JSON.parse(q.text.split("\n")[1] ?? "{}").output?.body
    ?.postContent as { id: string; made?: string }[] | undefined;
  if (rows?.find((x) => x.id.replace(/_/g, "-") === key)?.made
    !== "generated") return;
  const sample = (marketingFixture("production-plan") as
    { body: Plan }).body;
  Object.assign(body, { declares: sample.declares, routes: sample.routes,
    steps: sample.steps });
}

/** The model of a test: it makes the calls the step asks for, citing
 * what its task was built from, as a real agent does. */
export function scripted(seen: MarketingTask[] = []):
  (t: MarketingTask) => ModelSession {
  return (t) => ({ run: async (r) => {
    seen.push(t);
    for (const c of withUsed(t, scriptOf(t))!.calls) {
      // the sample rules send alone, which only a level 2 release may
      const doc = (c.input as { document?: { body?: {
        machineBoundaries?: { sendAlone: unknown[] } } } }).document;
      if (t.artifact === "community-rules" && doc?.body?.machineBoundaries) {
        doc.body.machineBoundaries.sendAlone = [];
      }
      // the media budget of the brief is the boosting sum the client
      // entered at set-up, where it entered one
      const bb = doc?.body as { budget?: Record<string, unknown> }
        | undefined;
      if (t.artifact === "client-brief" && bb?.budget) {
        const cap = await ceilings(r);
        if (cap) {
          bb.budget["mediaMonthly"] = cap.boostingAndOthers;
        }
      }
      const plan = (c.input as { document?: { body?: Plan } }).document
        ?.body;
      if (t.artifact === "production-plan" && plan?.piece?.kind
        === "picture" && t.key) {
        await generatedStill(r, t.client, t.key, plan);
      }
      await r.dispatch(c.tool, c.input as never);
    }
    return { reason: "finished", turns: 2, costMicros: 1000,
      usage: { inputTokens: 100, outputTokens: 50, cachedTokens: 0 } };
  } });
}

const OWNER = { userId: "u-owner-1", name: "Sam Owner",
  role: "client-owner" as const };

/** A made-up client's decisions: intake only, no approvals. */
export function decisionsOf(more: Partial<Decisions> = {}): Decisions {
  return { client: CLIENT, period: "2026-12-01-31d", sample: true,
    people: { owner: OWNER },
    intake: { by: "owner", at: "2026-12-06T08:00:00+04:00",
      website: "https://demo-bakery.example/",
      socialLinks: [{ platform: "instagram",
      url: "https://instagram.example/demo-bakery" }],
      notes: "A small family bakery. Made up for this test." },
    decisions: [], ...more };
}

export function writeDecisions(folder: string, d: Decisions) {
  writeFileSync(path.join(folder, "decisions.json"),
    JSON.stringify(d, null, 2));
}

/** The owner, as a test plays them: one decision for each stop. */
export function answerAll(waiting: readonly { kind: string;
  artifact: string; version: number; key?: string; screen?: string }[],
  have: Decisions["decisions"]): Decisions["decisions"] {
  const out = [...have];
  for (const s of waiting) {
    const kind = s.kind === "release" ? "release-document"
      : s.kind === "client-approve" ? "approve-document" : undefined;
    if (!kind) continue;
    const id = `${kind}-${s.artifact}-${s.version}`;
    if (out.some((d) => d.id === id)) continue;
    out.push({ kind, id, by: "owner", at: new Date().toISOString(),
      artifact: s.artifact, version: s.version,
      ...(s.key ? { key: s.key } : {}) } as never);
  }
  return out;
}
