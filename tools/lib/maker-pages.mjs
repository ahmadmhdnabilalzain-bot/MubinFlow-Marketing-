// The model guide a call reads (LEDGER 4zl, 5dt, 5dy): the call's
// declared actions, else its step's, name the craft work, and the work
// and model name the maker's pages in org/craft-handover.json. A missing
// guide never stops a call (4zo).
import fs from "node:fs";
import path from "node:path";
import { actionContext, actionMap } from "./actions.mjs";
import { actionsFor } from "./action-steps.mjs";
import { craftFor, markOf, craftMap } from "./craft-handover.mjs";
import { ownBlocks } from "./makers-own.mjs";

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

const MAKERS = "docs/benchmarks/makers/";

/** The maker manuals an action names beside its craft work. */
const manualsOf = (ids, map, root) => [...new Set(ids.flatMap((id) => {
  const rows = map.actions[id.replace(/^judge:/, "")]?.guides;
  return (rows ?? []).map(([f]) => f).filter((f) => f.startsWith(MAKERS));
}))].map((file) => ({ files: [file], text: `### from ${file}\n${
  fs.readFileSync(path.join(root, file), "utf8").trim()}` }));

/** { block, files, fixed } of a call: the pages of each work it does,
 * once; `fixed` when the step's row chose them (they are cached). */
export function makerPages(c, { order, root }) {
  const map = actionMap(root);
  // a judge of takes from several models reads each one's page
  const models = c.renderModels
    ?? [c.renderModel ?? actionContext().model];
  const text = c.actionText ?? c.query ?? "";
  const ids = idsOf(c, order, root);
  const got = [];
  const works = new Set(ids.map((id) => workOf(id, map)).filter(Boolean));
  for (const [work, model] of [...works].flatMap((w) =>
    models.map((m) => [w, m]))) {
    const made = model ?? craftMap(root).defaultModel[work.split("-")[0]];
    if (text.includes(markOf(work, made))) continue;
    try {
      got.push(craftFor({ work, model: made, root }));
    } catch {
      continue; // 4zo: no guide for this model, the step goes on
    }
  }
  const has = new Set(got.flatMap((x) => x.files));
  got.push(...manualsOf(ids, map, root).filter((x) => !has.has(x.files[0])
    && !text.includes(`### from ${x.files[0]}`)));
  got.push(...ownBlocks(ids, root)
    .filter((x) => !text.includes(x.text.split('\n')[0])));
  return { block: got.map((x) => x.text).join("\n\n"),
    files: [...new Set(got.flatMap((x) => x.files))],
    fixed: c.askStep === undefined };
}
