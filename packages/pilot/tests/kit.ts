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

/** For the made-up samples only, which list documents this walk never
 * files; the door tells a real agent never to leave a source out
 * (marketing/tests/marketing/built-from-told.test.ts). Here a refused
 * citation gives way to the version the task names, if any, and the
 * sample is sent again. */
async function dispatched(t: MarketingTask,
  r: Parameters<ModelSession["run"]>[0],
  tool: Parameters<typeof r.dispatch>[0], input: unknown) {
  const out = await r.dispatch(tool, input as never);
  const lost = /builds on (.+), which is not on file/.exec(
    JSON.stringify(out))?.[1];
  if (!lost) return;
  const e = (input as { document: { envelope: { builtFrom:
    { artifact: string; version: number }[] } } }).document.envelope;
  const gone = e.builtFrom.filter((c) =>
    lost.split(", ").includes(`${c.artifact} v${c.version}`));
  e.builtFrom = [...e.builtFrom.filter((c) => !gone.includes(c)),
    ...(t.builtFrom ?? []).filter((f) => gone.some((c) =>
      c.artifact === f.artifact && !e.builtFrom.some((h) =>
        h.artifact === f.artifact && !gone.includes(h))))];
  await r.dispatch(tool, input as never);
}

/** The model of a test: it makes the calls the step asks for. */
export function scripted(seen: MarketingTask[] = []):
  (t: MarketingTask) => ModelSession {
  return (t) => ({ run: async (r) => {
    seen.push(t);
    for (const c of withUsed(t, scriptOf(t, true))!.calls) {
      // the sample rules send alone, which only a level 2 release may
      const doc = (c.input as { document?: { body?: {
        machineBoundaries?: { sendAlone: unknown[] } } } }).document;
      if (t.artifact === "community-rules" && doc?.body?.machineBoundaries) {
        doc.body.machineBoundaries.sendAlone = [];
      }
      // the media budget of the brief is the boosting sum the client
      // entered at set-up, where it entered one
      const bb = doc?.body as { budget?: Record<string, unknown>;
        questionsForClient?: { questions?: { field: string }[] } } | undefined;
      if (t.artifact === "client-brief" && bb?.budget) {
        const cap = await ceilings(r);
        if (cap) {
          bb.budget["mediaMonthly"] = cap.boostingAndOthers;
          bb.questionsForClient = { questions: (bb.questionsForClient
            ?.questions ?? []).filter((q) =>
            q.field !== "budget.mediaMonthly") };
        }
      }
      await dispatched(t, r, c.tool, c.input);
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
    // the owner pays once the brief is approved: the one yes
    if (s.artifact === "client-brief"
      && !out.some((d) => d.kind === "pay")) {
      out.push({ kind: "pay", id: "pay-1", by: "owner",
        at: new Date().toISOString() });
    }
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
