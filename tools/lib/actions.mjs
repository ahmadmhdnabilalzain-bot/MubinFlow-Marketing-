// What a call does (LEDGER 4zl, 4zn): one vocabulary of actions in
// org/actions.json, declared in code. An action names its craft work and
// the maker's manuals it needs (maker-pages.mjs reads them, 5dy).
import { AsyncLocalStorage } from "node:async_hooks";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(
  import.meta.url)), "..", "..");

const joined = (v) => Array.isArray(v) ? v.map(joined)
  : v?.join ? v.join.join("")
    : v && typeof v === "object" ? Object.fromEntries(Object.entries(v)
      .map(([k, x]) => [k, joined(x)])) : v;

/** org/actions.json with long strings joined. */
export const actionMap = (root = ROOT) => joined(JSON.parse(fs
  .readFileSync(path.join(root, "org", "actions.json"), "utf8")));

/** org/artifact-actions.json: what each document step does. */
function documentRows(root) {
  const p = path.join(root, "org", "artifact-actions.json");
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : null;
}

/** A step that judges: it is never a maker, whatever it declares. */
export const judging = ({ stepKind, step } = {}) => stepKind === "review"
  || stepKind === "sign-off"
  || /(^|[-_ :])(judge|review|reviewer|sign-off)([-_ :]|$)/i.test(step ?? "");

const documentRow = (name, root) => {
  const map = documentRows(root);
  return map?.artifacts?.[map.steps?.[name] ?? name];
};

/** Whether `name` is a document step, with actions or none. */
export const isDocument = (name, root = ROOT) => !!documentRow(name, root);

/** The actions of a document step (an artifact, or a named step). */
export function documentActions(name, { judge, root = ROOT } = {}) {
  const row = documentRow(name, root);
  if (!row) return [];
  return judge || judging({ step: name })
    ? row.actions.map((x) => `judge:${x}`) : [...row.actions];
}

const store = new AsyncLocalStorage();
/** Runs `fn` with a caller's actions: { actions, kind, model }. */
export const withActions = (ctx, fn) => store.run({ ...store.getStore(),
  ...ctx }, fn);
export const actionContext = () => store.getStore() ?? {};
