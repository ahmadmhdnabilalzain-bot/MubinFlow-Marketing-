// Fakes for the generation loop's tests and live scenario: a model
// port that answers by step, and a render port. No model is called.
import { loopConfig } from "./gen-loop-config.mjs";
import { standInReading } from './prompt-write.mjs';
import { stepOf, withFixed } from "./gen-loop-fake.mjs";
import { had, lifting, ruled } from './had-testkit.mjs';

export const SEG = [{ id: "logo-bans", files: ["org/gen-loop.json"] },
  { id: "logo-review-bar", files: ["org/pre-make.json"] }];

export const job = (over = {}) => ({ id: "job-1", kind: "text",
  service: "logo", segments: SEG, task: "write the line", ...over });

/** The loop's config with the hold set as the test needs. */
export const config = (held, over = {}) => ({ ...loopConfig(),
  stubPool: loopConfig().testStubPool, reviewHold: { held },
  // a test's fake run outlives nothing (no shipped config says so)
  unfiled: true, ...over });

/** A review call that judges a made thing, not a written sheet. */
export const isJudge = (c) => String(c.task).includes(
  "--- the made thing ---");

function obeyed(c, text) {
  if (c.step === "draft") return withFixed(c.task, text);
  if (c.step !== "adjust") return text;
  const j = JSON.parse(text);
  return JSON.stringify({ ...j, text: withFixed(c.task, j.text) });
}

export { withFixed };

/** What the fake seat answers per step; `over` replaces a step. */
export function fakeModel(over = {}, log = []) {
  const say = {
    draft: () => "draft v1",
    // the sheet's review asks one change; a made thing passes its judge
    review: (c) => JSON.stringify({ adjustments: isJudge(c) ? []
      : [{ what: "shorter", where: "line 1", rule: "logo-bans" }],
    checked: c.segments.map((s) =>
      ({ segment: s.id, reason: "read" })) }),
    adjust: () => JSON.stringify({ outcomes: [{ index: 0,
      status: "applied" }], text: "draft v2" }),
    confirm: () => JSON.stringify({ settled: true, words: "Taken." }),
    rule: () => ruled("Keep draft v2."),
    have: () => had('I have the ruling.'),
    ack: () => had('I have the ruling.'),
    lift: (c) => lifting(String(c.task)),
    // a talk's one step: a ruling asked there does not let it stand;
    // asked to confirm, the seat says yes in that form
    talk: (c) => {
      const task = String(c.task);
      if (task.includes('"stands"')) return ruled('It is not used.', false);
      return task.includes('"settled"')
        ? '{"settled":true,"words":"Taken."}' : had('I have the ruling.');
    },
    ...over };
  return async (c) => {
    log.push(c);
    // the two seats of a "stands" answer whatever the step is called
    const a = lifting(String(c.task)) ?? say[c.step](c);
    const got = typeof a === "string" ? { text: a, model: c.model } : a;
    return { ...got, text: obeyed(c, got.text) };
  };
}

export const fakeRender = (log = []) => async (c) => {
  log.push(c);
  return { content: `render of ${c.plan}`, note: `${c.stage} render` };
};

/** The builder's word that it can build from what it was given, or null
 * where the call is another. */
export const receipt = (r) => (r.task?.includes(
  'You are about to build from') ? { costUsd: 0, model: r.model,
  text: '{"settled":true,"words":"received: I build it"}' } : null);

/** An ask stub for a site that used to call once: the draft step goes
 * to `draftAsk`, the review answers "nothing to adjust" with a reason
 * per segment, so the loop's final is the draft. */
export function stepAsk(draftAsk, service = "website") {
  const ids = loopConfig().testStubPool[service].map((s) =>
    `${service}/${s.id}`);
  return async (r) => {
    // a maker prompt's second reading: the draft stands
    if (r.draft !== undefined && r.maker) return standInReading(r);
    const got = receipt(r);
    if (got) return got;
    const step = stepOf(r.system);
    if (step === "draft") {
      const d = await draftAsk(r);
      return { callId: 'stand-in-draft', ...d,
        text: withFixed(r.task, d.text) };
    }
    return { text: JSON.stringify({ adjustments: [], checked: ids.map(
      (segment) => ({ segment, reason: "read" })) }), costUsd: 0,
    model: r.model };
  };
}

/** The review call of a test: nothing to adjust, a reason per segment
 * named in the message the loop carried. */
export const emptyReview = async (a) => ({ text: JSON.stringify({
  adjustments: [], checked: [...String(a.carried ?? "").matchAll(
    /## segment (\S+)/g)].map((m) => ({ segment: m[1], reason: "read" }))
}), costUsd: 0, model: a.model });

/** The loop open, as a test kit sets it for a whole test file. */
export const openLoop = () => ({ config: config(false),
  ask: emptyReview });
