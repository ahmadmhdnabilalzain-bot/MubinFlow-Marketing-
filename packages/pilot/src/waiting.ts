// What a stop for a person says, in plain words: what is waited for,
// from whom, and what the document says (as it was written).
import type { MarketingStep } from "@payroll/engine/marketing";
import type { Decisions } from "./decisions";
import type { Pilot } from "./host";

/** The text of a document body, in reading order, as written. */
export function sayOf(body: unknown, max = 700): string {
  const out: string[] = [];
  const walk = (v: unknown, name: string, depth: number) => {
    if (out.join(" ").length > max || depth > 6) return;
    if (typeof v === "string") out.push(name ? `${name}: ${v}` : v);
    else if (Array.isArray(v)) v.forEach((x) => walk(x, name, depth + 1));
    else if (v && typeof v === "object") {
      for (const [k, x] of Object.entries(v)) walk(x, k, depth + 1);
    }
  };
  walk(body, "", 0);
  const text = out.join(" / ");
  return text.length > max ? `${text.slice(0, max)} ...` : text;
}

const WHO: Record<string, string> = { "client-approve": "the client's "
  + "owner", release: "the client's owner" };

/** One waiting step, as a sentence a business owner can follow. */
export async function describeStep(p: Pilot, d: Decisions,
  s: MarketingStep): Promise<string> {
  const l = await p.ports.store.list(d.client, "document", (x) =>
    x.envelope.artifact === s.artifact
    && x.envelope.version === s.version);
  const doc = l.ok ? l.records[0]?.record : undefined;
  const what = s.kind === "client-approve" ? "approve" : s.kind === "release"
    ? "release" : s.kind;
  const owner = Object.entries(d.people).find(([, x]) =>
    x.role === "client-owner")?.[0];
  const on = doc ? ` The document says: ${sayOf(doc.body)}`
    : " The document cannot be read.";
  return `Waiting for ${WHO[s.kind] ?? String(s.by)} to ${what} `
    + `${s.artifact} version ${s.version}`
    + `${s.key ? ` (${s.key})` : ""}. No decision on file`
    + `${owner ? ` from "${owner}"` : ""} answers it yet.${on}`;
}

/** What waits in the queue as actions, for the owner named. */
export async function describeActions(p: Pilot, d: Decisions,
  session: string): Promise<string[]> {
  const q = await p.queue.list({ session, client: d.client });
  if (!q.ok) return [];
  return q.entries.filter((e) => e.kind === "action").map((e) =>
    `Waiting for the client to release "${String(e.prepared["classId"])}"`
    + ` (${String(e.prepared["class"] ?? "an action")}), due ${
      String(e.prepared["dueAt"])}. ${e.why.message}`);
}

/** A piece the expert did not decide for, as the walk reports it. */
export type Held = { artifact: string; version: number;
  key?: string | undefined; why: string };

/** Why the rule said no, one line each, in plain words. */
export function heldLines(held: readonly Held[]): string[] {
  return held.map((h) => `The client let the expert decide, but the `
    + `rule did not approve ${h.artifact} version ${h.version}${
      h.key ? ` (${h.key})` : ""}, so it waits for the client: ${
      h.why}`);
}
