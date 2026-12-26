// The loop record (LEDGER 4ty): what every delivered artefact carries
// to show it passed all five steps, and the delivery check that
// refuses an artefact without a whole record.
import { judgingObject } from "./judging-object.mjs";
import crypto from "node:crypto";
import { isOpus, isSonnet, LoopRefusal } from "./gen-loop-config.mjs";
import { talkProblems } from "./talks.mjs";

export const STEPS = ["pool", "draft", "review", "adjust", "final"];
export const sha = (x) => crypto.createHash("sha256").update(x)
  .digest("hex");

/** The text of an answer that holds one JSON object (it may be fenced). */
export function jsonOf(text, what) {
  const t = String(text ?? "");
  // the whole span first: a string inside may hold a code fence
  const m = /```(?:json)?\s*([\s\S]*?)```/.exec(t);
  for (const body of [t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1),
    m?.[1]]) {
    try {
      const v = JSON.parse(body);
      if (v && typeof v === "object") return v;
    } catch { /* the next form */ }
  }
  throw new LoopRefusal(`${what} is not one JSON object`);
}

/** The adjustments of a review, or a refusal: each says what, where
 * and which rule; an empty list needs a reason per segment checked. */
export function parseReview(text, segments) {
  const j = judgingObject(text, (v) => (Array.isArray(v.adjustments)
    ? (v.adjustments.length ? "fault" : "pass") : undefined));
  if (!j) throw new LoopRefusal("the review is not one JSON object");
  const adj = j.adjustments;
  if (!Array.isArray(adj)) throw new LoopRefusal("the review has no "
    + "adjustments list");
  adj.forEach((a, i) => {
    for (const k of ["what", "where", "rule"]) {
      if (typeof a?.[k] !== "string" || a[k].trim() === "") {
        throw new LoopRefusal(`adjustment ${i} names no ${k}`);
      }
    }
  });
  const checked = Array.isArray(j.checked) ? j.checked : [];
  if (adj.length === 0) {
    for (const s of segments) {
      const c = checked.find((x) => x?.segment === s.id);
      if (!c || typeof c.reason !== "string" || !c.reason.trim()) {
        throw new LoopRefusal("an empty review needs a reason for "
          + `segment ${s.id}`);
      }
    }
  }
  return { adjustments: adj, checked };
}

/** The outcome of each adjustment, or a refusal when one is left open:
 * applied, or refused with a reason. */
export function parseAdjust(text, count) {
  const j = jsonOf(text, "the adjusted draft");
  const out = Array.isArray(j.outcomes) ? j.outcomes : [];
  const rows = [];
  for (let i = 0; i < count; i += 1) {
    const o = out.find((x) => x?.index === i);
    const ok = o && (o.status === "applied" || (o.status === "refused"
      && typeof o.reason === "string" && o.reason.trim() !== ""));
    if (!ok) throw new LoopRefusal(`adjustment ${i} is neither applied `
      + "nor refused with a reason: the final is blocked");
    rows.push({ outcome: o.status, reason: o.reason ?? "" });
  }
  if (typeof j.text !== "string" || j.text.trim() === "") {
    throw new LoopRefusal("the adjusted draft is empty");
  }
  return { rows, text: j.text };
}

function stepProblems(r) {
  const got = (r.steps ?? []).map((s) => s.name).join(",");
  if (got !== STEPS.join(",")) return [`steps are "${got}", not `
    + STEPS.join(",")];
  const bad = r.steps.filter((s) => !["done", "none-needed"]
    .includes(s.status));
  return bad.map((s) => `step ${s.name} is ${s.status}`);
}

/** A record with review points holds their talk, confirmed
 * (org/talk-channels.json), whatever its age or version. */
function talkGate(r) {
  if ((r.adjustments?.length ?? 0) > 0 && !(r.talks?.length)) {
    return ["the review's points were never confirmed"];
  }
  return talkProblems(r.talks);
}

/** Every reason a record is not whole; [] when it is. */
export function recordProblems(r, content) {
  if (!r || typeof r !== "object") return ["no loop record"];
  const out = [...stepProblems(r), ...talkGate(r),
    // a rule read carries its talk list; no read, no rule talk
    ...(r.rules ? talkProblems(r.rules.talks) : [])];
  if (!r.job) out.push("no job id");
  const segs = r.pool?.segments ?? [];
  if (segs.length === 0 || segs.some((s) => !s.id || !s.sha)) {
    out.push("no pool segments with a sha");
  }
  if (!isSonnet(r.draftModel)) out.push("draft not on Sonnet");
  if (!isOpus(r.reviewModel)) out.push("review not on Opus");
  const open = (r.adjustments ?? []).filter((a) => a.outcome !== "applied"
    && !(a.outcome === "refused" && a.reason));
  if (open.length) out.push(`${open.length} adjustment(s) not applied`);
  if (r.rules && r.rules.status !== "clear") {
    out.push(`the rule read is ${r.rules.status}`);
  }
  if (r.status !== "final") out.push(`status is ${r.status}`);
  if (!r.finalHash || r.finalHash !== sha(content ?? "")) {
    out.push("final hash does not match the artefact");
  }
  return out;
}

/** The delivery step: refuses an artefact without a whole record. */
export function assertDeliverable(art) {
  const bad = recordProblems(art?.record, art?.content);
  if (bad.length) throw new LoopRefusal(`artefact ${art?.record?.job
    ?? "?"} not delivered: ${bad.join("; ")}`);
  return art;
}

/** The asset record of a made picture (the contract's
 * MarketingAssetRecord, origin "made"), from its loop record: the model
 * and route that rendered it and the id of the loop record. The caller
 * that holds the store files it with `marketingRecordAsset`. Refused
 * unless the record is whole and names its render. */
export function assetRecordOf(art, where) {
  assertDeliverable(art);
  const r = art.record;
  if (!r.render?.model || !r.render?.route) throw new LoopRefusal(
    `artefact ${r.job} has no render model and route to record`);
  return { client: where.client, jobNumber: where.jobNumber,
    path: where.path, origin: "made", model: r.render.model,
    route: r.render.route, loop: r.job, at: where.at };
}
