// The three forms of one call, for the blind comparison: (a) the door's
// text as before; (b) the same with the action's guides last, next to
// the task; (c) the action's guides and only the rules tagged for it,
// next to the task.
import fs from "node:fs";
import path from "node:path";
import { assemble } from "../../tools/lib/model-door.mjs";
import { retrieve, passageBlock } from "../../tools/lib/pool-retrieve.mjs";
import { systemWith } from "../../tools/lib/prompt-cache.mjs";
import { guidelinesOf } from "../../tools/lib/plan-guidelines.mjs";
import { forCall } from "../../tools/lib/actions.mjs";

const HERE = import.meta.dirname;
const tags = JSON.parse(fs.readFileSync(path.join(HERE, "rule-tags.json"),
  "utf8"));
const START = new RegExp("^### (?=(docs|skills|org)/|mistakes-of-agents|"
  + "seo-geo-rubric|ui-bans-judge|review-bar)", "m");

/** The rule blocks of a door prefix: { name, text }. */
export function blocksOf(prefix) {
  const body = prefix.split("\n## The knowledge pool: a map")[0];
  return body.split(new RegExp(START.source, "gm"))
    .filter((t) => t && /^[\w-]/.test(t) && !t.startsWith("##"))
    .filter((t) => !/^(docs|skills|org)$/.test(t))
    .map((t) => ({ name: t.split("\n")[0].trim(), text: `### ${t}` }));
}

const expand = (xs) => xs.flatMap((x) => tags.groups[x] ?? [x]);
export function binds(name, action) {
  const row = tags.rows.find(([re]) => new RegExp(re).test(name));
  return !row || expand(row[1]).includes(action);
}

export function formsOf(c) {
  const k = assemble(c.role, undefined, { service: c.service });
  const passages = passageBlock(retrieve({ services: k.rules.services,
    role: k.agent, kind: "make", query: c.task }));
  const act = forCall({ declared: c.actions, text: c.task });
  const old = c.picture ? `${guidelinesOf().text}\n\n--- job ---\n` : "";
  const full = systemWith({ ...k, guides: "" }, c.system);
  const msg = (...x) => x.filter(Boolean).join("\n\n");
  const blocks = blocksOf(k.prefix);
  const bound = blocks.filter((b) => c.actions.some((a) => binds(b.name,
    a)));
  const rules = ["## Rules that bind this action",
    ...bound.map((b) => b.text)].join("\n\n");
  return { ids: act.ids, opened: act.record.opened,
    dropped: blocks.filter((b) => !bound.includes(b))
      .map((b) => ({ name: b.name, chars: b.text.length })),
    a: { system: full, message: msg(passages, old + c.task) },
    b: { system: full, message: msg(passages, old, act.block, c.task) },
    c: { system: c.system, message: msg(rules, act.block, c.task) },
    rules };
}
