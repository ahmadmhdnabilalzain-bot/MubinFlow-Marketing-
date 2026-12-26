// The decisions file: the only place a person's decision comes from.
// It is written by the owner or the lead, never by the driver.
import { readFileSync } from "node:fs";
import path from "node:path";
import { z } from "zod";
import {
  MarketingCostTable, MarketingPublishedFigures,
  MarketingPeriod,
} from "@payroll/contract";

const Role = z.enum(["client-owner", "client-member", "operator"]);

/** A person who gives decisions, as the identity port knows them. */
const Tier = z.enum(["lean", "standard", "ambitious", "none"]);

export const Person = z.strictObject({
  userId: z.string().min(1).max(80), name: z.string().min(1).max(120),
  role: Role });

const Who = {
  id: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_.-]{0,59}$/),
  by: z.string().min(1).max(60),
  at: z.iso.datetime({ offset: true }),
  note: z.string().max(100_000).optional(),
  /** Under what authority it was given, in the giver's words. */
  authority: z.string().max(300).optional() };

const Doc = { artifact: z.string().min(1).max(80),
  version: z.number().int().min(1).optional(),
  key: z.string().max(80).optional() };

/** One decision of one person, entered when what it answers waits. */
export const Decision = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("plan"), ...Who,
    card: z.string().regex(/^[A-Za-z][A-Za-z0-9_-]{3,79}$/),
    documents: z.array(z.strictObject({ artifact: z.string().min(1),
      version: z.number().int().min(1) })).optional() }),
  z.strictObject({ kind: z.literal("approve-document"), ...Who, ...Doc,
    /** The recommendation only: the tier chosen, or none. */
    tier: Tier.optional(),
    proof: z.string().max(300).optional() }),
  z.strictObject({ kind: z.literal("release-document"), ...Who, ...Doc,
    tier: Tier.optional(),
    proof: z.string().max(300).optional() }),
  z.strictObject({ kind: z.literal("release"), ...Who,
    action: z.string().min(1).max(80),
    item: z.string().max(80).optional() }),
  z.strictObject({ kind: z.literal("review"), ...Who,
    review: z.enum(["on", "off"]) }),
  z.strictObject({ kind: z.literal("pause"), ...Who,
    reason: z.string().min(1).max(300) }),
  z.strictObject({ kind: z.literal("resume"), ...Who }),
  /** The client owner lets the expert decide, up to this date. */
  z.strictObject({ kind: z.literal("expert-decides"), ...Who,
    end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) }),
]);
export type Decision = z.infer<typeof Decision>;

/** A choice made in advance that covers every decision of its kinds:
 * "the client lets the expert decide". The product has no switch for
 * it, so the driver enters each covered approval as its own dated
 * decision of this person, stating this authority. */
export const Standing = z.strictObject({
  by: z.string().min(1).max(60), at: Who.at,
  words: z.string().min(1).max(300),
  covers: z.array(z.enum(["approve-document", "release-document"]))
    .min(1) });

/** The days the client asked the content to cover: the whole period
 * if unset. */
const Days = z.number().int().min(1).max(366);

/** What the client handed over at set-up. */
export const IntakeIn = z.strictObject({
  by: z.string().min(1).max(60), at: Who.at, days: Days.optional(),
  website: z.string().max(300).optional(),
  socialLinks: z.array(z.strictObject({ platform: z.string().min(1)
    .max(40), url: z.string().max(300) })).max(20).optional(),
  notes: z.string().max(2000).optional(),
  files: z.array(z.strictObject({ purpose: z.string().min(1).max(40),
    path: z.string().min(1).max(300) })).max(20).optional() });

/** Where a real token is: the NAME of an environment variable, never
 * the token. `placeholder` says the variable holds a stand-in because
 * the machine's network door supplies the real token. */
export const KeyFrom = z.strictObject({
  env: z.string().regex(/^[A-Z][A-Z0-9_]{2,79}$/),
  placeholder: z.boolean().optional(),
  /** Google only: the services whose key the machine's network door
   * puts in the header. */
  headerRead: z.array(z.enum(["places", "youtube", "pagespeed"]))
    .max(3).optional() });
export type KeyFrom = z.infer<typeof KeyFrom>;

/** Platforms the client's own account is linked for real, by the
 * variable that holds the client's token. */
export const Link = z.partialRecord(z.enum(["instagram", "facebook"]),
  KeyFrom);
export type Link = z.infer<typeof Link>;

/** The public sources taken for real; each is off unless named. */
export const Sources = z.strictObject({
  /** The data provider's token (TikTok, Facebook, Instagram). */
  provider: KeyFrom.optional(),
  /** Google's key: the maps source, YouTube and the speed test. */
  google: KeyFrom.optional() });
export type Sources = z.infer<typeof Sources>;

/** The whole file. Fields of `choices` are put over the client's
 * records of the same name, and the store checks the result. */
export const Decisions = z.strictObject({
  client: z.string().regex(/^[a-z0-9][a-z0-9-]{1,62}$/),
  period: MarketingPeriod,
  people: z.record(z.string().min(1).max(60), Person),
  platforms: z.array(z.string().min(1).max(60)).optional(),
  /** Platforms linked for real (the client's own token), by the name
   * of the variable that holds it; every other platform stays the
   * demonstration. Unset: the demonstration alone. */
  link: Link.optional(),
  /** Operator data, entered by the operator and no one else: the
   * published figures a projection leans on, each with its address and
   * the day it was read. Unset: none (a sample client gets one made-up
   * row). */
  publishedFigures: MarketingPublishedFigures.shape.rows.optional(),
  /** The operator's cost table: each part of the cost of a piece, set
   * by the operator or measured. Unset: the demonstration figures,
   * which price a sample client and never a real one. */
  costTable: MarketingCostTable.optional(),
  /** The public sources and the maps source taken for real. */
  sources: Sources.optional(),
  /** True only for tests and demonstrations: what the file leaves out
   * is then filled from the contract's sample client. Unset: nothing
   * of a client's comes from a sample, and a missing profile or content
   * choice refuses the run. */
  sample: z.boolean().optional(),
  /** The documents (artifact ids) this run may take steps on; every
   * other document is left, and the stop says so. Unset: all. */
  only: z.array(z.string().min(1).max(60)).min(1).max(80).optional(),
  /** Most steps side by side; the pilot's default (6) if unset. */
  parallel: z.number().int().min(1).max(12).optional(),
  /** Documents that exist before the run, such as the sold proposal:
   * each a JSON file `{envelope, body}` inside the run folder. */
  documents: z.array(z.strictObject({ path: z.string().min(1).max(300),
    period: z.string().optional(), key: z.string().optional() }))
    .max(20).optional(),
  intake: IntakeIn.optional(), standing: Standing.optional(),
  choices: z.strictObject({
    /** Days asked for; kept as `days` on the period budget. */
    days: Days.optional(),
    profile: z.record(z.string(), z.unknown()).optional(),
    contentChoice: z.record(z.string(), z.unknown()).optional(),
    periodBudget: z.record(z.string(), z.unknown()).optional(),
    scope: z.record(z.string(), z.unknown()).optional(),
    settings: z.record(z.string(), z.unknown()).optional(),
  }).optional(),
  decisions: z.array(Decision).max(500),
}).superRefine((d, ctx) => {
  const seen = new Set<string>();
  const people = new Set(Object.keys(d.people));
  for (const p of Object.keys(d.link ?? {})) {
    if (d.platforms?.includes(p)) ctx.addIssue({ code: "custom",
      path: ["link", p],
      message: `${p} is both a demonstration platform and linked` });
  }
  const check = (id: string, by: string, at: (string | number)[]) => {
    if (!people.has(by)) ctx.addIssue({ code: "custom", path: at,
      message: `"${by}" is not named under people` });
    if (id !== "" && seen.has(id)) ctx.addIssue({ code: "custom",
      path: at, message: `the id "${id}" is used twice` });
    seen.add(id);
  };
  if (d.intake) check("", d.intake.by, ["intake", "by"]);
  if (d.standing) check("", d.standing.by, ["standing", "by"]);
  d.decisions.forEach((x, i) => check(x.id, x.by,
    ["decisions", i, "by"]));
});
export type Decisions = z.infer<typeof Decisions>;

/** Where the file is kept in a run folder. */
export const decisionsPath = (folder: string) =>
  path.join(folder, "decisions.json");

/** Reads and checks the file; the message says what is wrong. */
export function readDecisions(folder: string):
  { ok: true; decisions: Decisions } | { ok: false; message: string } {
  let raw: unknown;
  try { raw = JSON.parse(readFileSync(decisionsPath(folder), "utf8")); }
  catch (e) {
    return { ok: false, message: `decisions.json cannot be read: ${
      e instanceof Error ? e.message : "unknown"}` };
  }
  const p = Decisions.safeParse(raw);
  if (p.success) return { ok: true, decisions: p.data };
  return { ok: false, message: p.error.issues.map((i) => `${
    i.path.join(".")}: ${i.message}`).join("; ") };
}

/** What is taken for real: only what the decisions file names. */
export const sourcesOf = (d: Decisions) => ({
  ...(d.link ? { link: d.link } : {}), ...d.sources });
