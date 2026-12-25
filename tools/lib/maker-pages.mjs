// The model guide a call reads (LEDGER 4zl, 5dt, 5dy): the call's
// declared actions, else its step's, name the craft work, and the work
// and model name the maker's pages in org/craft-handover.json. A missing
// guide never stops a call (4zo).
import { actionContext, actionMap } from "./actions.mjs";
import { actionsFor } from "./action-steps.mjs";
import { craftFor, markOf, craftMap } from "./craft-handover.mjs";

/** The craft work of one action id, judged or made. */
const workOf = (id, map) => {
  const a = map.actions[id.replace(/^judge:/, "")];
  return (id.startsWith("judge:") ? a?.judge?.craft : a?.craft)?.work;
};

/** The call's actions: its own and its step's. The call's words open
 * no page: only a declared or listed step calls or judges a model. */
function idsOf(c, order, root) {
  const context = actionContext();
  const declared = [...new Set([...context.actions ?? [],
    ...c.actions ?? []])];
  const { actions, step } = actionsFor(declared, { step: c.step,
    askStep: c.askStep, role: c.role, order, stepKind: c.stepKind }, root);
  const judged = step ? step.judge : c.stepKind === "review";
  return judged ? actions.map((id) => `judge:${id.replace(/^judge:/, "")}`)
    : actions;
}

/** { block, files, fixed } of a call: the pages of each work it does,
 * once; `fixed` when the step's row chose them (they are cached). */
export function makerPages(c, { order, root }) {
  const map = actionMap(root);
  const model = c.renderModel ?? actionContext().model;
  const text = c.actionText ?? c.query ?? "";
  const got = [];
  for (const work of new Set(idsOf(c, order, root)
    .map((id) => workOf(id, map)).filter(Boolean))) {
    const made = model ?? craftMap(root).defaultModel[work.split("-")[0]];
    if (text.includes(markOf(work, made))) continue;
    try {
      got.push(craftFor({ work, model: made, root }));
    } catch {
      continue; // 4zo: no guide for this model, the step goes on
    }
  }
  return { block: got.map((x) => x.text).join("\n\n"),
    files: [...new Set(got.flatMap((x) => x.files))],
    fixed: c.askStep === undefined };
}
