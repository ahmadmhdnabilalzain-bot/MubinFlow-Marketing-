// A render carries the id of its plan (LEDGER 4tz, W-DOOR). A render
// is a paid call to a picture, film or voice port (fal, ElevenLabs)
// whose prompt a model wrote. That model call opened the pool; the
// render proves it by naming the call: `planId` is the plan call's id in
// the job's usage file, and the line it points to must have carried the
// pool. A render with no plan id, or one that points to a call that did
// not carry the pool, is refused before anything is sent.

import { textSha } from './set-marks.mjs';

// tools that only read or listen (a film watcher writes about a film)
const STT = new RegExp("speech-to-text|scribe|audio-isolation|"
  + "forced-alignment|fal-ai/video-understanding|openrouter/router/video");

/** Whether a metered request is a render from a prompt. */
export function isRender(r) {
  if (r.provider !== "fal" && r.provider !== "elevenlabs") return false;
  if (STT.test(r.path)) return false;
  const j = r.json ?? {};
  return typeof j.prompt === "string" || (r.provider === "elevenlabs"
    && (typeof j.text === "string" || Array.isArray(j.inputs)));
}

/** Why no reading in the job's lines clears this set prompt, or null:
 * one must have carried the pool's rules and passed these very words. */
function pairProblem(prompt, lines) {
  if (typeof prompt !== 'string') return 'a set prompt is paid for with '
    + 'the words it was read with; none were given';
  const mark = textSha(prompt);
  const read = lines.filter((l) => l.outcome === 'ok'
    && l.kind === 'rule-read' && Array.isArray(l.rules)
    && Array.isArray(l.read));
  if (!read.length) return 'no rule reading of a set prompt in this job';
  const mine = read.filter((l) => l.read.includes(mark));
  if (!mine.length) return 'no rule reading of this prompt: it was not '
    + 'read, or was changed after the reading';
  const pooled = mine.filter((l) => l.rules.length);
  if (!pooled.length) return 'the rule reading of this prompt carried no '
    + 'pool';
  return pooled.some((l) => l.passed?.includes(mark)) ? null
    : 'the rule reading did not pass this prompt';
}

/** Why `planId` is not the id of a pool-carrying plan call among the
 * job's usage `lines`, or null when it is. */
export function planProblem(planId, lines, prompt) {
  if (typeof planId !== "string" || planId === "") return "a render "
    + "carries the id of the plan call that produced its prompt; none "
    + "was given";
  const hit = lines.find((l) => l.callId === planId
    && l.outcome === "ok");
  if (!hit) return `plan call ${planId} is not an answered call of this `
    + "job";
  // a set writer's call carries its own guides: its reading holds the pool
  if (hit.kind === 'maker-write') return pairProblem(prompt, lines);
  if (hit.delivered !== true || !hit.pool?.segments?.length) {
    return `plan call ${planId} did not carry the pool`;
  }
  return null;
}
