// What the proofs share: a run folder outside the repository, a
// made-up client's decisions file, and a scripted stand-in for the
// model that goes through the real runner and the real tool host.
import {
  copyFileSync, mkdirSync, mkdtempSync, readdirSync, readFileSync,
  symlinkSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { MarketingTask } from "@payroll/contract";
import type { ModelSession } from "@payroll/marketing-runner";
import { scriptOf } from
  "../../marketing/tests/marketing/services/m2a-kit";
import type { Decisions } from "../src/decisions";

const REPO = path.resolve(path.dirname(fileURLToPath(
  import.meta.url)), "../../..");

/** The repository as a proof runs it. An agent whose pack is not
 * written has no definition in the product and is refused at run time;
 * a proof that walks the whole roster gives each such agent, in a copy
 * of the root outside the repository, a definition borrowed from the
 * copywriter, so the walk goes on. The product's files are linked, not
 * copied, and nothing in the repository is changed. */
function rootWithBorrowed(): string {
  const packs = JSON.parse(readFileSync(path.join(REPO, "org",
    "packs.json"), "utf8")).packs as Record<string,
    { awaitingPack?: boolean }>;
  const dir = mkdtempSync(path.join(tmpdir(), "pilot-root-"));
  for (const e of readdirSync(REPO)) {
    if (![".git", "agents"].includes(e)) {
      symlinkSync(path.join(REPO, e), path.join(dir, e));
    }
  }
  mkdirSync(path.join(dir, "agents"));
  for (const a of readdirSync(path.join(REPO, "agents"))) {
    symlinkSync(path.join(REPO, "agents", a), path.join(dir, "agents", a));
  }
  for (const [id, row] of Object.entries(packs)) {
    if (row.awaitingPack !== true) continue;
    mkdirSync(path.join(dir, "agents", id));
    copyFileSync(path.join(REPO, "agents", "copywriter", "agent.md"),
      path.join(dir, "agents", id, "agent.md"));
  }
  return dir;
}

export const ROOT = rootWithBorrowed();
export const CLIENT = "demo-bakery";

export const tempRun = () =>
  mkdtempSync(path.join(tmpdir(), "pilot-test-"));

const money = (fils: number) => `${Math.floor(fils / 100)}.${
  String(fils % 100).padStart(2, "0")}`;

/** Where the client entered budgets, the standard tier carries them,
 * the lean tier half and the ambitious tier double. */
async function shaped(r: { dispatch: (n: string, i: unknown) =>
  Promise<{ text: string }> }, tiers: { monthlyContent: string;
  monthlyBoosting: string }[]) {
  const q = await r.dispatch("intake_read", { part: "budgets" });
  const j = JSON.parse(q.text.split("\n")[1] ?? "{}");
  const list = j.output?.intake?.budgets ?? [];
  const b = list.at(-1)?.budgets;
  if (!b) return;
  const f = (m: string) => Number(m.replace(".", ""));
  [[0.5, 0], [1, 1], [2, 2]].forEach(([k, i]) => {
    tiers[i!]!.monthlyContent = money(Math.round(f(b.contentCreating)
      * k!));
    tiers[i!]!.monthlyBoosting = money(Math.round(f(b.boostingAndOthers)
      * k!));
  });
}

/** The model of a test: it makes the calls the step asks for. */
export function scripted(seen: MarketingTask[] = [],
  opts: { excess?: number } = {}):
  (t: MarketingTask) => ModelSession {
  return (t) => ({ run: async (r) => {
    seen.push(t);
    for (const c of scriptOf(t).calls) {
      // the sample rules send alone, which only a level 2 release may
      const doc = (c.input as { document?: { body?: {
        machineBoundaries?: { sendAlone: unknown[] } } } }).document;
      if (t.artifact === "community-rules" && doc?.body?.machineBoundaries) {
        doc.body.machineBoundaries.sendAlone = [];
      }
      // the tiers name what the sizing holds for each sum, asked of the
      // product itself: `excess` pieces more than it holds is refused
      const tiers = (doc?.body as { tiers?: { monthlyContent: string;
        buys: { kind: string; perWeek: number }[] }[] } | undefined)?.tiers;
      if (t.artifact === "agency-recommendation" && tiers) {
        await shaped(r, tiers as never);
        for (const x of tiers) {
          const q = await r.dispatch("intake_read", { part: "sizing",
            budget: x.monthlyContent, days: 30 });
          const j = JSON.parse(q.text.split("\n")[1] ?? "{}");
          const held = (j.output?.sizing?.perWeek?.perKind ?? []) as {
            kind: string; count: number }[];
          x.buys = held.filter((k) => k.count > 0).slice(0, 2).map((k) =>
            ({ kind: k.kind, perWeek: k.count + (opts.excess ?? 0) }));
        }
      }
      await r.dispatch(c.tool, c.input);
    }
    return { reason: "finished", turns: 2, costMicros: 1000,
      usage: { inputTokens: 100, outputTokens: 50, cachedTokens: 0 } };
  } });
}

const OWNER = { userId: "u-owner-1", name: "Sam Owner",
  role: "client-owner" as const };

/** A made-up client's decisions: intake only, no approvals. */
export function decisionsOf(more: Partial<Decisions> = {}): Decisions {
  return { client: CLIENT, period: "2026-12", sample: true,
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
    if (s.screen === "plan") {
      if (!out.some((d) => d.kind === "plan")) {
        out.push({ kind: "plan", id: "plan-1", by: "owner",
          at: new Date().toISOString(), card: "pm_demo_a1" });
      }
      continue;
    }
    const kind = s.kind === "release" ? "release-document"
      : s.kind === "client-approve" ? "approve-document" : undefined;
    if (!kind) continue;
    const id = `${kind}-${s.artifact}-${s.version}`;
    if (out.some((d) => d.id === id)) continue;
    out.push({ kind, id, by: "owner", at: new Date().toISOString(),
      artifact: s.artifact, version: s.version,
      ...(s.artifact === "agency-recommendation"
        ? { tier: "standard" } : {}),
      ...(s.key ? { key: s.key } : {}) } as never);
  }
  return out;
}
