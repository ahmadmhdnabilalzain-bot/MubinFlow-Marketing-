// runSocialChain: steps 1 to 10 of LEDGER 4ez as one call. Each step
// takes the previous step's output; a stopped step ends the chain and
// says which step and why. Nothing is invented to get past a stop.
import { findRivals } from "@payroll/marketing-rival-find";
import { readShop } from "@payroll/marketing-shop-read";
import { barsOf, comparisonOf } from "./bars";
import { clientBrief, shopHandle, topicsOf } from "./brief";
import { makeCost, makePlan, makeSpec } from "./make";
import { poolOf, studyAll } from "./study";
import type { ChainInput, ChainRecord, ChainResult, ChainSeams, Step,
  StepName } from "./types";

type Rec = Partial<ChainRecord> & Pick<ChainRecord, "input" | "steps">;

const done = <T>(step: StepName, value: T): Step<T> =>
  ({ ok: true, stopped: false, step, value });

function end(r: Rec, why: Extract<Step<unknown>, { ok: false }>):
  ChainResult {
  r.steps.push({ step: why.step, ok: false, note: why.reason });
  return { ok: false, stopped: why, record: r };
}

async function shopStep(i: ChainInput, s: ChainSeams) {
  const profile = await readShop(i.url, s.shop);
  if (profile.counts.total === 0) return { ok: false as const,
    stopped: true as const, step: "shop" as const,
    reason: "the shop read found no products" };
  return done("shop", profile);
}

async function rivalStep(i: ChainInput, s: ChainSeams, r: Rec) {
  const brief = clientBrief(r.profile!, i.name);
  const want = i.minRivals ?? 5;
  const shortlist = await findRivals(brief, { ...s.rivals, now: i.now,
    top: want + (i.spare ?? 2) });
  r.shortlist = shortlist;
  const ok = shortlist.top.length;
  if (ok < want) return { ok: false as const, stopped: true as const,
    step: "rivals" as const, reason: `${ok} verified rivals found, `
      + `${want} needed` };
  return done("rivals", shortlist);
}

type Halt = Extract<Step<unknown>, { ok: false }> | null;

const note = (r: Rec, step: StepName, text: string) =>
  r.steps.push({ step, ok: true, note: text });

/** Steps 1 and 2. */
async function front(i: ChainInput, s: ChainSeams, r: Rec):
  Promise<Halt> {
  const shop = await shopStep(i, s);
  if (!shop.ok) return shop;
  r.profile = shop.value;
  note(r, "shop", `${r.profile.counts.total} products read`);
  const theirs = shopHandle(r.profile);
  if (theirs !== null && theirs !== i.handle.toLowerCase()) {
    note(r, "shop", `the shop links @${theirs}; the brief names `
      + `@${i.handle}`);
  }
  const riv = await rivalStep(i, s, r);
  if (!riv.ok) return riv;
  note(r, "rivals", `${riv.value.top.length} verified rivals ranked`);
  return null;
}

/** Steps 3 to 6. */
async function studied(i: ChainInput, s: ChainSeams, r: Rec):
  Promise<Halt> {
  const topics = topicsOf(r.profile!);
  const st = await studyAll(poolOf(r.shortlist!.top), s, topics, i);
  if (!st.ok) return st;
  r.study = st.value;
  r.watchCost = st.value.watch;
  note(r, "study", `client and ${st.value.rivals.length} rivals studied`);
  r.bars = barsOf(comparisonOf(r.study.client, r.study.rivals));
  note(r, "bars", "bar set per kind and dimension");
  return null;
}

/** Steps 7 to 10. */
async function built(i: ChainInput, s: ChainSeams, r: Rec): Promise<Halt> {
  const plan = await makePlan(r.bars!, topicsOf(r.profile!), i, s);
  if (!plan.ok) return plan;
  r.plan = plan.value;
  note(r, "plan", `${plan.value.specs.length} pieces planned`);
  r.spec = makeSpec(r.plan, s);
  const shots = r.spec.pieces.reduce((n, p) => n + p.shots.length, 0);
  note(r, "spec", `${shots} shots specified`);
  const { cost, price } = makeCost(r.plan, s);
  r.cost = cost;
  r.price = price;
  note(r, "cost", `cost AED ${(cost.costAedMicros / 1e6).toFixed(2)}`);
  note(r, "price", price.text);
  return null;
}

/** Runs the chain. `seams` hold every outside service. */
export async function runSocialChain(input: ChainInput,
  seams: ChainSeams): Promise<ChainResult> {
  const r: Rec = { input, steps: [] };
  for (const stage of [front, studied, built]) {
    const halt = await stage(input, seams, r);
    if (halt !== null) return end(r, halt);
  }
  return { ok: true, stopped: null, record: r as ChainRecord };
}
