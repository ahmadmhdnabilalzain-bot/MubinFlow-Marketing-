// What the proofs share: a run folder outside the repository, a
// made-up client's decisions file, and a scripted stand-in for the
// model that goes through the real runner and the real tool host.
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { MarketingTask } from "@payroll/contract";
import type { ModelSession } from "@payroll/marketing-runner";
import { scriptOf } from
  "../../marketing/tests/marketing/services/m2a-kit";
import { marketingFixture } from "@payroll/marketing/marketing";
import type { Decisions } from "../src/decisions";

const REPO = path.resolve(path.dirname(fileURLToPath(
  import.meta.url)), "../../..");

export const ROOT = REPO;
export const CLIENT = "demo-bakery";

export const tempRun = () =>
  mkdtempSync(path.join(tmpdir(), "pilot-test-"));

const money = (fils: number) => `${Math.floor(fils / 100)}.${
  String(fils % 100).padStart(2, "0")}`;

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

const filsOf = (m: string) => Number(m.replace(".", ""));

/** A plan on Instagram: the first two kinds the sizing holds, a few a
 * week each, and `excess` more on the first, which the sizing refuses. */
async function planOf(r: Dispatch, sum: string, excess: number,
  each: number) {
  const q = await r.dispatch("intake_read", { part: "sizing",
    budget: sum, days: 30 });
  const j = JSON.parse(q.text.split("\n")[1] ?? "{}");
  const held = (j.output?.sizing?.perWeek?.perKind ?? []) as {
    kind: string; count: number; price: string;
    lengthEachSeconds?: number }[];
  const presents: Record<string, string> = { image: "picture-post",
    "short-video": "reel", carousel: "carousel", story: "story" };
  return held.filter((k) => k.count > 0 && presents[k.kind]).slice(0, 2)
    .map((k, i) => ({ platform: "instagram", kind: k.kind,
      presents: presents[k.kind], priceEach: k.price,
      ...(k.lengthEachSeconds ? { lengthSeconds: k.lengthEachSeconds }
        : {}), reason: `A steady ${k.kind}.`,
      perWeek: i === 0 && excess > 0 ? k.count + excess
        : Math.min(each, k.count) }));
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
      // a tier with a publishing action states a plan, asked of the
      // product's own sizing as its upper bound: a tier with none names
      // no pieces. `excess` pieces more than the sizing holds is refused
      const tiers = (doc?.body as { tiers?: { monthlyContent: string;
        holds: string[]; plan: unknown[] }[]; programme?: {
        id: string; discipline: string }[] } | undefined);
      if (t.artifact === "agency-recommendation" && tiers?.tiers) {
        const cap = await ceilings(r);
        for (const [n, x] of tiers.tiers.entries()) {
          const social = (id: string) => tiers.programme?.find((a) =>
            a.id === id)?.discipline === "social";
          (x as unknown as { services: unknown[] }).services = [];
          // the sizing bound is the sum entered; none: a notional one
          const bound = cap?.contentCreating ?? "500.00";
          x.plan = x.holds.some(social) ? await planOf(r, bound,
            opts.excess ?? 0, n + 1) : [];
          const y = x as unknown as { monthlyContent: string;
            monthlyBoosting: string; unspent?: string;
            totalMonthly?: string; categories?: unknown[] };
          // a tier's total is the sum of its lines, a month of them
          const lines = x.plan as { priceEach: string; perWeek: number;
            presents: string; lengthSeconds?: number;
            monthlyCount?: number; monthTotal?: string }[];
          let month = 0;
          const cats = new Map<string, { presents: string;
            lengthSeconds?: number; monthlyCount: number; n: number }>();
          for (const l of lines) {
            const n = Math.floor(l.perWeek * 30 / 7);
            l.monthlyCount = n;
            l.monthTotal = money(filsOf(l.priceEach) * n);
            month += filsOf(l.priceEach) * n;
            const k = `${l.presents}/${l.lengthSeconds ?? 0}`;
            const c = cats.get(k) ?? { presents: l.presents,
              ...(l.lengthSeconds ? { lengthSeconds: l.lengthSeconds }
                : {}), monthlyCount: 0, n: 0 };
            c.monthlyCount += n; c.n += filsOf(l.priceEach) * n;
            cats.set(k, c);
          }
          y.monthlyContent = money(month);
          y.categories = [...cats.values()].map(({ n, ...c }) =>
            ({ ...c, total: money(n) }));
          if (cap) y.monthlyBoosting = money(Math.round(filsOf(
            cap.boostingAndOthers) * [0.25, 0.5, 1][n]!));
          y.totalMonthly = money(month + filsOf(y.monthlyBoosting));
          y.unspent = "The rest of the sums you entered stays unspent.";
          // a sum too small to hold a piece holds no publishing action
          if (x.plan.length === 0) {
            x.holds = x.holds.filter((i) => !social(i));
            (x as { sumBuys?: string }).sumBuys = "Its sum buys the "
              + "set-up and the fixes first; no piece is published.";
          }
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
