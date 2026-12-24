import { z } from "zod";
import {
  marketingClaimCues,
  marketingIsBareNone,
  marketingReachPromises,
  marketingSameText,
} from "./marketing-attention-lists";
import { marketingLanguageCodes } from "./marketing-order-languages";

type Ctx = z.RefinementCtx;
type Path = (string | number)[];
const fail = (ctx: Ctx, path: Path, message: string) =>
  ctx.addIssue({ code: "custom", path, message });

/** Every text of a value, with its path. */
export function marketingLeaves(v: unknown, path: Path = []):
  { path: Path; text: string }[] {
  if (typeof v === "string") return [{ path, text: v }];
  if (Array.isArray(v)) {
    return v.flatMap((x, i) => marketingLeaves(x, [...path, i]));
  }
  if (v && typeof v === "object") {
    return Object.entries(v).flatMap(([k, x]) =>
      marketingLeaves(x, [...path, k]));
  }
  return [];
}

/** No two fields the same once case, spaces and marks are set aside. */
export function checkDistinct(v: unknown, ctx: Ctx, path: Path) {
  const seen = new Map<string, string>();
  for (const l of marketingLeaves(v)) {
    const key = marketingSameText(l.text);
    if (key === "") continue;
    const at = l.path.join(".");
    const first = seen.get(key);
    if (first !== undefined) {
      fail(ctx, [...path, ...l.path],
        `this field repeats ${first}: say something else, or leave it out`);
    } else seen.set(key, at);
  }
}

/** No promise of reach in any field. */
export function checkReach(v: unknown, ctx: Ctx, path: Path) {
  for (const l of marketingLeaves(v)) {
    const hit = marketingReachPromises(l.text);
    if (hit.length > 0) {
      fail(ctx, [...path, ...l.path],
        `nobody can promise reach: remove "${hit.join('", "')}"`);
    }
  }
}

/** A reason to act: text, or `{none: reason}`; never a bare "none". */
export function checkReasons(c: { share: unknown; save: unknown;
  comment: unknown }, ctx: Ctx, path: Path) {
  const kinds = ["share", "save", "comment"] as const;
  let stated = 0;
  for (const k of kinds) {
    const v = c[k];
    if (typeof v === "string") {
      if (marketingIsBareNone(v)) {
        fail(ctx, [...path, k],
          `"${v}" is a bare answer: state the reason, or {none: why}`);
      } else stated += 1;
    } else if (v && typeof v === "object") {
      const why = (v as { none?: string }).none ?? "";
      if (marketingIsBareNone(why)) {
        fail(ctx, [...path, k, "none"], "give the reason there is none");
      }
    }
  }
  if (stated === 0) {
    fail(ctx, [...path, "share"],
      "at least one of share, save and comment is a stated reason");
  }
}

/** A hook that makes a claim names its proof, or the submit is refused. */
export function checkCues(hooks: Record<string, string | undefined>,
  ctx: Ctx, path: Path, proofs: string[]) {
  for (const [lang, h] of Object.entries(hooks)) {
    if (!h) continue;
    for (const c of marketingClaimCues(h)) {
      const got = proofs.includes("*") || proofs.some((p) => p.toLowerCase()
        .includes(c.matched.toLowerCase()));
      if (!got) {
        fail(ctx, [...path, lang],
          `the hook says ${c.cue} ("${c.matched}") and names no proof`);
      }
    }
  }
}

/** The hooks the piece's language asks for. */
export function checkHookLanguage(hooks: { en?: string | undefined;
  ar?: string | undefined }, language: string, ctx: Ctx, path: Path) {
  const need = marketingLanguageCodes(language);
  for (const l of need) {
    if (!(hooks as Record<string, string | undefined>)[l]) {
      fail(ctx, [...path, l], `the piece is in ${language}: a hook in ${l}`);
    }
  }
}

type Built = { artifact: string; version: number };
type Doc = { envelope: { artifact: string; builtFrom: Built[] } };

/** A reference to another document is one the document is built from. */
export function checkBuiltFrom(doc: Doc, ref: Built, ctx: Ctx, path: Path) {
  const own = doc.envelope.artifact === ref.artifact;
  const has = doc.envelope.builtFrom.some((b) =>
    b.artifact === ref.artifact && b.version === ref.version);
  if (own || !has) {
    fail(ctx, path, own ? "a case does not rest on its own document"
      : `${ref.artifact} v${ref.version} is not in builtFrom`);
  }
}
