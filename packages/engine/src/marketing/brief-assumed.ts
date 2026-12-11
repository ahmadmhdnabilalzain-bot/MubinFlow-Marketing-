// An assumed value of a client brief: graded `assumed`, with its basis
// and a dated source, and never the client's word. A truthful brief
// that lacks a number does not stop the work: the agency may assume
// one, mark what rests on it provisional, and ask the client to
// confirm or replace it. Nothing provisional is released as final.
import { MARKETING_LIFECYCLE } from "@payroll/contract";
import type { MarketingArtifactId } from "@payroll/contract";
import { marketingSameField, marketingNeedsFields } from "./brief-standing";

/** An assumed field of a brief, as it stands there. */
export type AssumedField = { field: string; value: unknown;
  basis: string; source: string; date: string };

/** A field as it is read: how it is known, never a bare number. */
export type FieldRead =
  | { grade: "stated"; value: unknown }
  | { grade: "assumed"; value: unknown; basis: string; source: string;
    date: string }
  | { grade: "not-known"; notKnown: string; askedOf: string }
  | { grade: "absent" };

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const str = (v: unknown) => typeof v === "string" ? v : "";

/** The `assumed` form: a value with its basis, source and date. */
function assumedOf(v: Record<string, unknown>, path: string):
  AssumedField | null {
  return "assumed" in v && typeof v["basis"] === "string"
    ? { field: path, value: v["assumed"], basis: v["basis"],
      source: str(v["source"]), date: str(v["date"]) } : null;
}

function walk(v: unknown, path: string, out: AssumedField[]): void {
  if (Array.isArray(v)) {
    v.forEach((x, i) => walk(x, path === "" ? String(i)
      : `${path}.${i}`, out));
  } else if (isObject(v)) {
    const a = assumedOf(v, path);
    if (a !== null) {
      out.push(a);
      return;
    }
    for (const [k, x] of Object.entries(v)) {
      walk(x, path === "" ? k : `${path}.${k}`, out);
    }
  }
}

/** Every assumed field of a brief body, with the path it stands at. */
export function marketingBriefAssumed(body: unknown): AssumedField[] {
  const out: AssumedField[] = [];
  walk(body, "", out);
  return out;
}

/** One field of a brief, graded: stated, assumed, not known, absent. */
export function marketingReadField(body: unknown, path: string):
  FieldRead {
  const v = path.split(".").reduce<unknown>((x, k) =>
    isObject(x) || Array.isArray(x)
      ? (x as Record<string, unknown>)[k] : undefined, body);
  if (v === undefined) return { grade: "absent" };
  if (isObject(v)) {
    const a = assumedOf(v, path);
    if (a !== null) return { grade: "assumed", ...a };
    if (typeof v["notKnown"] === "string") {
      return { grade: "not-known", notKnown: v["notKnown"],
        askedOf: str(v["askedOf"]) };
    }
  }
  return { grade: "stated", value: v };
}

/** A field as every reader shows it: an assumed value never reads as
 * the client's, so it always carries the word and where it comes from. */
export function marketingShowField(r: FieldRead): string {
  switch (r.grade) {
    case "stated": return String(r.value);
    case "assumed": return `${String(r.value)} (assumed: ${r.basis}; `
      + `${r.source}, ${r.date}; the client has not confirmed it)`;
    case "not-known": return `not known: ${r.notKnown}`;
    default: return "not on record";
  }
}

/** The documents a document rests on, as the lifecycle data says. */
function upstream(id: MarketingArtifactId, seen: Set<string>): void {
  const row = (MARKETING_LIFECYCLE as Record<string, {
    needs?: readonly { artifact: string }[];
    needsWhen?: readonly { artifact: string }[] }>)[id];
  for (const n of [...(row?.needs ?? []), ...(row?.needsWhen ?? [])]) {
    if (!seen.has(n.artifact)) {
      seen.add(n.artifact);
      upstream(n.artifact as MarketingArtifactId, seen);
    }
  }
}

/** The assumed fields a document rests on: those it needs itself, and
 * those of every document it is built on. Empty means it stands on the
 * client's own word. */
export function marketingProvisionalFor(id: MarketingArtifactId,
  assumed: readonly string[]): string[] {
  const ids = new Set<string>([id]);
  upstream(id, ids);
  const mine = [...ids].flatMap((x) =>
    marketingNeedsFields(x as MarketingArtifactId));
  return assumed.filter((a) => mine.some((n) => marketingSameField(n, a)));
}

/** What an answer re-opens: the fields assumed before that are now the
 * client's word or a different assumption, and the documents that rest
 * on them. The host makes each of those documents again. */
export function marketingAssumptionReopens(before: unknown, after: unknown,
  ids: readonly MarketingArtifactId[]):
  { artifact: MarketingArtifactId; fields: string[] }[] {
  const was = marketingBriefAssumed(before);
  const changed = was.filter((a) => {
    const now = marketingReadField(after, a.field);
    return now.grade === "stated" || now.grade === "not-known"
      || (now.grade === "assumed" && (now.value !== a.value
        || now.basis !== a.basis));
  }).map((a) => a.field);
  return ids.flatMap((artifact) => {
    const fields = marketingProvisionalFor(artifact, changed);
    return fields.length === 0 ? [] : [{ artifact, fields }];
  });
}
