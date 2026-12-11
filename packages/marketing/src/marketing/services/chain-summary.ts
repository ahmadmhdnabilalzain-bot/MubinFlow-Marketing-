// What an agent is told of a chain run: a summary, in data. The whole
// record stays in the host's store; the summary points to it.
import type { ChainRecordView, ChainResultView } from "./chain-types";

type Rec = ChainRecordView;

/** The summary of a run, complete or stopped. A stop is the answer:
 * its step and its reason, and the steps that ran. */
export function marketingChainSummary(r: ChainResultView): Record<string, any> {
  const rec = r.record;
  const steps = rec.steps.map((s) => ({ step: s.step, ok: s.ok,
    note: s.note }));
  const stop = r.ok ? null : { step: r.stopped.step,
    reason: r.stopped.reason };
  const base = { state: r.ok ? "complete" : "stopped", stop, steps };
  if (!rec.profile) return base;
  const p = rec.profile;
  const rivals = (rec.shortlist?.top ?? []).slice(0, 5).map((s, i) => ({
    rank: i + 1, name: s.name, handle: s.handle ?? null, host: s.host,
    niche: s.niche, evidence: s.nicheEvidence.slice(0, 4),
    uaeSignals: s.uaeSignals, verified: s.verified }));
  const roster = rec.study?.roster ?? [];
  return { ...base,
    profile: { products: p.counts.total, method: p.method,
      categories: p.categories.slice(0, 6).map((c) => c.name) },
    rivals,
    studied: roster.map((x) => ({ handle: x.handle, state: x.state,
      posts: x.posts, reason: x.reason })),
    ...(rec.bars ? { bars: bars(rec.bars) } : {}),
    ...(rec.plan ? { plan: { mix: rec.plan.mix,
      pieces: rec.plan.specs.map((s) => ({ id: s.id, kind: s.kind })) } }
      : {}),
    ...(rec.cost && rec.price ? { cost: { aedMicros: rec.cost.costAedMicros,
      pieces: rec.cost.pieces.length },
    price: { aed: rec.price.priceAed, floor: rec.price.floor,
      text: rec.price.text } } : {}),
  };
}

function bars(b: NonNullable<Rec["bars"]>) {
  return Object.fromEntries(Object.entries(b.bars).map(([kind, set]) =>
    [kind, { counts: b.counts[kind as keyof typeof b.counts],
      bars: Object.fromEntries(Object.entries(set).flatMap(([d, x]) => x
        ? [[d, { value: x.value, setBy: x.setBy }]] : [])) }]));
}
