// The five steps at the lifecycle level (LEDGER 4ty, the lead's ruling):
// a runner step of a document is already draft -> review -> adjust ->
// final, host-validated, so the loop wraps it, never buffers it:
//   1 rules   the services' rules go before the maker's first message
//   2 draft   the maker's `start`, filed for review, on Sonnet
//   3 review  the signer's `sign-off`, on Opus
//   4 adjust  the maker's `submit` after a return, on Sonnet
//   5 final   the sign-off
// While the owner's hold (4ua, org/gen-loop.json reviewHold) stands, a
// sign-off is not run: the document waits for review and nothing is
// signed off. Each step files a loop record beside its run.
import fs from "node:fs";
import path from "node:path";
import { isOpus, isSonnet, reviewHeld } from "./gen-loop-config.mjs";
import { openPool } from "./gen-loop-pool.mjs";
import { activeConfig } from "./gen-loop-session.mjs";
import { liftFor } from "./review-lift.mjs";

/** The seat's own model when it wins over 4ty (the lead's ruling of
 * 2026-12-24): an Opus seat of org/runtime.json makes and signs on Opus,
 * the account manager (5bn) is always on its own. */
function seatRules(agent) {
  const m = JSON.parse(fs.readFileSync(new URL("../../org/runtime.json",
    import.meta.url), "utf8")).models[agent];
  return m && (agent === "account-manager" || isOpus(m)) ? m : null;
}

const STAGE = { start: "draft", submit: "adjust", "sign-off": "review" };

/** What one runner step needs of the loop. `services`: the job's. */
export function lifecycleOf(spec, deps, services) {
  const cfg = deps.loop ?? activeConfig();
  const pool = openPool({ id: spec.artifact, services }, undefined, cfg);
  const block = pool.segments.map((s) => `## segment ${s.id}\n${s.text}`)
    .join("\n\n");
  const sign = spec.kind === "sign-off";
  // the owner's one-step lift of the hold (4ym), else held
  const lift = sign && reviewHeld(cfg) ? liftFor(cfg, spec) : null;
  return { cfg, pool,
    held: sign && reviewHeld(cfg) && !lift,
    /** The rules of the services, to go before the first message. */
    block: `[owner rules of the services (4ty)]\n${block}`,
    /** A trial's own model wins, then the seat's rule; else a maker is
     * Sonnet, a signer Opus (4ty). */
    modelFor: (asked) => deps.model ?? seatRules(spec.agent) ?? (sign
      ? (isOpus(asked) ? asked : cfg.models.review)
      : (isSonnet(asked) ? asked : cfg.models.draft)),
    /** The record of this step. */
    record: (out) => ({ version: 1, job: `${spec.jobNumber}:${spec.artifact}`,
      kind: "text", service: pool.services.join(","), stage: STAGE[spec.kind],
      step: spec.kind, pool: { segments: pool.segments.map((s) => ({
        id: s.id, sha: s.sha })) }, draftModel: cfg.models.draft,
      reviewModel: cfg.models.review, model: out.model,
      status: out.ok ? (sign ? "signed-off" : "filed-for-review")
        : "failed", ...(lift ? { ownerLift: lift,
        docVersion: spec.version } : {}) }),
    /** The record, filed beside the step's run. */
    write(dir, out) {
      const rec = this.record(out);
      fs.writeFileSync(path.join(dir, `${spec.artifact}-${spec.agent}-`
        + `${spec.kind}.loop.json`), JSON.stringify(rec, null, 1));
      return rec;
    } };
}
