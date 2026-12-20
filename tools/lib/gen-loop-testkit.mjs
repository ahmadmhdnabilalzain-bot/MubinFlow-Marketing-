// Fakes for the generation loop's tests and live scenario: a model
// port that answers by step, and a render port. No model is called.
import { loopConfig } from "./gen-loop-config.mjs";

export const SEG = [{ id: "logo-bans", files: ["org/gen-loop.json"] },
  { id: "logo-review-bar", files: ["org/pre-make.json"] }];

export const job = (over = {}) => ({ id: "job-1", kind: "text",
  service: "logo", segments: SEG, task: "write the line", ...over });

/** The loop's config with the hold set as the test needs. */
export const config = (held, over = {}) => ({ ...loopConfig(),
  reviewHold: { held }, ...over });

/** What the fake seat answers per step; `over` replaces a step. */
export function fakeModel(over = {}, log = []) {
  const say = {
    draft: () => "draft v1",
    review: (c) => JSON.stringify({ adjustments: [{ what: "shorter",
      where: "line 1", rule: "logo-bans" }], checked: c.segments.map((s) =>
      ({ segment: s.id, reason: "read" })) }),
    adjust: () => JSON.stringify({ outcomes: [{ index: 0,
      status: "applied" }], text: "draft v2" }),
    ...over };
  return async (c) => {
    log.push(c);
    const a = say[c.step](c);
    return typeof a === "string" ? { text: a, model: c.model } : a;
  };
}

export const fakeRender = (log = []) => async (c) => {
  log.push(c);
  return { content: `render of ${c.plan}`, note: `${c.stage} render` };
};
