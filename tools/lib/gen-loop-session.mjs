// The five-step loop for a runner step (LEDGER 4ty): a model session
// that works through tools and files artefacts. `loopSession(inner)`
// wraps it:
//   1 pool    the job's services' segments ride in the first message
//   2 draft   the run on Sonnet; its tool calls that file anything are
//             RECORDED, not sent to the host (the reads still are)
//   3 review  Opus reviews the recorded artefacts against the segments
//   4 adjust  a second recorded run on Sonnet applies the adjustments
//   5 final   the final calls are replayed to the host, once
// While the review is held (4ts) the draft run is made and nothing is
// filed: the run ends as an error that says so. The loop record rides
// on the end as `loop`.
import { generate } from "./gen-loop.mjs";
import { madeJson } from "./gen-loop-record.mjs";
import { loopConfig } from "./gen-loop-config.mjs";
import { usageContext, withUsage } from "./usage.mjs";

/** Tools that only read go to the host as they are (the config's
 * `sessionReadTools`); every other tool is held until the final. */
const readsOf = (cfg) => new RegExp((cfg.sessionReadTools ?? ["$^"])
  .join("|"));
const ACK = "recorded for the review (4ty); it is filed after it";
const NOTE = "\n\nEnd your last message, after your usual answer, with a "
  + "fenced block ```outcomes holding one JSON object "
  + '{"outcomes":[{"index","status":"applied|refused","reason"}]}, one '
  + "entry per adjustment. File the adjusted artefacts again with the "
  + "same tools.";
const OUT = /```outcomes\s*([\s\S]*?)```/;
const serial = (t) => JSON.stringify({ filed: t.calls.map((c) => ({
  tool: c.name, input: c.input })), answer: t.said });

/** One run with the filing calls and the agent's messages held back;
 * returns the calls, the messages, the end and the last message. */
async function recorded(inner, r, first, model, isRead) {
  const calls = [];
  const messages = [];
  const end = await inner.run({ ...r, first, model,
    emit: (e) => { if (e.kind === "message") messages.push(e.text);
      else r.emit(e); },
    dispatch: async (name, input) => {
      if (isRead.test(name)) return r.dispatch(name, input);
      calls.push({ name, input });
      return { text: ACK, images: [] };
    } });
  if (end.reason !== "finished") throw new Error(`the ${model} run ended: `
    + `${end.reason}${end.error ? ` (${end.error})` : ""}`);
  return { calls, end, messages, said: messages.at(-1) ?? "" };
}

async function review(o, c, ctx, cost) {
  const ask = o.ask ?? (await import("./claude-ask.mjs")).claudeAsk;
  const a = await withUsage({ ...ctx, step: `${ctx.step}-review` }, () =>
    ask({ model: c.model, system: c.system, task: c.task,
      step: "review", carried: c.carried,
      channel: c.channel, read: c.read }));
  cost.usd += a.costUsd ?? 0;
  return { text: a.text, model: a.model ?? c.model };
}

/** A step of the review talk (confirm, rule, have): one plain call. */
async function talk(o, c, ctx, cost) {
  const ask = o.ask ?? (await import("./claude-ask.mjs")).claudeAsk;
  const a = await withUsage({ ...ctx, step: `${ctx.step}-${c.step}` }, () =>
    ask({ model: c.model, system: c.system, task: c.task,
      step: c.step, carried: c.carried,
      channel: c.channel, work: c.work, read: c.read }));
  cost.usd += a.costUsd ?? 0;
  return { text: a.text, model: a.model ?? c.model };
}

/** The model port of the loop over a session. `st` keeps what the two
 * runs made. */
function port(inner, r, o, ctx, st) {
  return async (c) => {
    if (c.step === "review") return review(o, c, ctx, st.cost);
    if (c.step !== "draft" && c.step !== "adjust") {
      return talk(o, c, ctx, st.cost);
    }
    const adj = c.step === "adjust";
    const t = await withUsage({ ...ctx, step: `${ctx.step}-${c.step}` },
      () => recorded(inner, r, adj ? c.task + NOTE : c.task, c.model,
        st.reads));
    st.cost.micros += t.end.costMicros;
    st.end = t.end;
    if (!adj) { st.final = t; return { text: serial(t), model: c.model }; }
    const m = OUT.exec(t.said);
    t.said = t.said.replace(OUT, "").trimEnd();
    t.messages = [...t.messages.slice(0, -1), t.said];
    st.final = t;
    return { text: JSON.stringify({ outcomes: m ? madeJson(m[1],
      "the outcomes block").outcomes : [], text: serial(t) }),
    model: c.model };
  };
}

/** Why a host answer refused the call, or null. */
function refusalOf(text) {
  const m = /^\{"refused":true,.*\}$/m.exec(text ?? "");
  if (!m) return null;
  const { code, message } = JSON.parse(m[0]);
  return `${code}: ${message}`;
}

/** Replays the held calls to the host; the refusals that no later call
 * of the same tool made good. */
async function file(r, calls) {
  const refused = new Map();
  for (const c of calls) {
    const why = refusalOf((await r.dispatch(c.name, c.input))?.text);
    if (why) refused.set(c.name, why);
    else refused.delete(c.name);
  }
  return [...refused].map(([name, why]) => `${name}: ${why}`);
}

const failed = (r, why, cost, record) => ({ reason: "error", turns: 0,
  usage: { inputTokens: 0, outputTokens: 0, cachedTokens: 0 },
  costMicros: cost.micros + Math.round(cost.usd * 1e6), error: why,
  ...(record ? { loop: record } : {}) });

async function runLoop(inner, r, o) {
  const cfg = o.config ?? loopConfig();
  const ctx = { ...usageContext() };
  // a judge, a review or a log is not a generation: it runs as it was
  const skip = (cfg.sessionPassThrough ?? ["$^"]).join("|");
  if (new RegExp(skip, "i").test(ctx.step ?? "")
    || (cfg.sessionPassThroughKinds ?? []).includes(ctx.kind)) {
    return inner.run(r);
  }
  const st = { cost: { micros: 0, usd: 0 }, final: null,
    reads: readsOf(cfg) };
  const services = o.services ?? ctx.services ?? (o.service
    ? [o.service] : undefined);
  const job = { id: `${ctx.job ?? "job"}:${ctx.step ?? "step"}`,
    kind: "text", services, task: r.first };
  let made;
  try {
    made = await generate(job, { config: cfg, pool: o.pool
      && ((j) => o.pool(j)), model: port(inner, r, o, ctx, st),
    // the held tool calls of the draft and adjust runs, filed with a talk
    keep: () => ({ final: st.final, end: st.end }),
    restore: (x) => Object.assign(st, x) });
  } catch (e) { return failed(r, String(e?.message ?? e), st.cost); }
  if (made.record.status === "review-held") {
    return failed(r, "review held (4ts): the draft is not filed",
      st.cost, made.record);
  }
  const refused = await file(r, st.final.calls);
  for (const m of st.final.messages) r.emit({ kind: "message", text: m });
  const costMicros = st.cost.micros + Math.round(st.cost.usd * 1e6);
  if (refused.length) {
    return { ...st.end, reason: "error", costMicros,
      error: `not filed: ${refused.join("; ")}`, loop: made.record };
  }
  return { ...st.end, costMicros, loop: made.record };
}

let injected = {};
/** A test's own loop config and review call, set in code by a test kit
 * (no variable can open the hold, LEDGER 4ua): { config, ask }. */
export const injectLoop = (o) => { injected = o ?? {}; };

/** The loop config in force: a test kit's, else the shipped file. */
export const activeConfig = () => injected.config ?? loopConfig();

/** `inner`, run through the five-step loop. `o`: { services | service,
 * ask, config, pool } (tests replace the seams). */
export function loopSession(inner, o = {}) {
  return { run: (r) => runLoop(inner, r, { ...injected, ...o }) };
}

