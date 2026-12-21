// `artifact_patch` (4xx): repair named fields of the draft last sent,
// then check or submit the patched document. Only the faulted paths
// travel; every other part of the draft stays as it was.
import {
  MarketingArtifactSubmitInput, type MarketingArtifactPatchInput,
} from "@payroll/contract";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";
import { marketingToolDocCheck, marketingToolSubmit } from
  "./toolhost-docs-submit";

type Patch = { path: string; value: unknown };
type Applied = { ok: true; doc: unknown } | { ok: false; message: string };

const BANNED = new Set(["__proto__", "constructor", "prototype"]);
const isBox = (v: unknown): v is Record<string, unknown> | unknown[] =>
  v !== null && typeof v === "object";

/** The value one step below `at`, or null when there is none. */
function child(at: unknown, key: string): unknown {
  if (Array.isArray(at)) {
    return /^\d+$/.test(key) ? at[Number(key)] : undefined;
  }
  return isBox(at) && Object.hasOwn(at, key)
    ? (at as Record<string, unknown>)[key] : undefined;
}

/** Sets one path in a copy of `root`; the parent must exist. */
function setPath(root: unknown, p: Patch): string | null {
  const keys = p.path.split(".");
  if (keys.some((k) => k === "" || BANNED.has(k))) {
    return `${p.path}: not a path`;
  }
  let at: unknown = root;
  for (const k of keys.slice(0, -1)) at = child(at, k);
  const last = keys[keys.length - 1] ?? "";
  if (!isBox(at)) return `${p.path}: its parent does not exist`;
  if (Array.isArray(at)) {
    if (!/^\d+$/.test(last) || Number(last) >= at.length) {
      return `${p.path}: no such item`;
    }
    at[Number(last)] = p.value;
  } else (at as Record<string, unknown>)[last] = p.value;
  return null;
}

/** Applies each patch to a copy of `doc` (dotted path, an array item
 * by its number). A path whose parent does not exist is refused and
 * nothing is applied. Pure. */
export function marketingApplyPatches(doc: unknown,
  patches: Patch[]): Applied {
  const copy = structuredClone(doc);
  for (const p of patches) {
    const bad = setPath(copy, p);
    if (bad !== null) return { ok: false, message: bad };
  }
  return { ok: true, doc: copy };
}

/** A path as the draft holds it: `envelope.…` is the envelope's, any
 * other path is the body's. */
const inDraft = (path: string): string =>
  path === "envelope" || path.startsWith("envelope.") ? path
    : `body.${path}`;

/** `artifact_patch`: the draft last sent, with these fields changed,
 * checked (nothing is filed) or submitted. */
export async function marketingToolPatch(env: MarketingToolEnv,
  i: MarketingArtifactPatchInput): Promise<MarketingToolAnswer> {
  const { run } = env;
  if (i.client !== run.client) {
    return marketingToolNo("other-client", "not the task's client");
  }
  if (i.artifact !== run.step.artifact) {
    return marketingToolNo("not-your-document", "not the task's document");
  }
  const draft = env.reads?.draft.get(i.artifact);
  if (draft === undefined) {
    return marketingToolNo("not-read",
      "check or submit the whole document once first");
  }
  const made = marketingApplyPatches(draft, i.patches.map((p) =>
    ({ path: inDraft(p.path), value: p.value })));
  if (!made.ok) return marketingToolNo("bad-input", made.message);
  env.reads?.draft.set(i.artifact, made.doc);
  const sent = { document: made.doc, as: i.as };
  const whole = MarketingArtifactSubmitInput.safeParse(sent);
  // A patched draft out of its shape is told its faults, not filed.
  const a = i.then === "submit" && whole.success
    ? await marketingToolSubmit(env, whole.data)
    : await marketingToolDocCheck(env, sent);
  return a.ok && typeof a.output === "object" && a.output !== null
    ? { ...a, output: { ...a.output, patched: i.patches.map((p) =>
      p.path) } } : a;
}
