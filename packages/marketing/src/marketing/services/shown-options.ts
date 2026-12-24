// LEDGER 4nz: no option shown to a client or the owner is ever deleted.
// Every place that shows a set of options keeps one record of what was
// shown and what was picked, added to and never changed: the learning
// library reads these later to see why one was chosen over the others.
// Written once under the store's create-only rule; a later showing or a
// later pick is another record. The sites are listed in
// org/option-sites.json and tools/option-keep.test.mjs holds the list
// and the code together.
import { MarketingClientId, Timestamp, marketingSha256 }
  from "@payroll/contract";
import { z } from "zod";
import type { MarketingStoreOps } from "../ports/store";

const Id = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/);

/** What one step showed: the order, the step, every option shown and
 * the one picked (none yet, or none taken). */
export const MarketingShownOptions = z.strictObject({
  client: MarketingClientId,
  order: Id,
  step: z.string().regex(/^[a-z0-9][a-z0-9-]{0,59}$/),
  shown: z.array(Id).min(1).max(40),
  picked: Id.nullable(),
  at: Timestamp,
}).superRefine((r, ctx) => {
  if (new Set(r.shown).size !== r.shown.length) {
    ctx.addIssue({ code: "custom", path: ["shown"],
      message: "an option is shown once" });
  }
  if (r.picked !== null && !r.shown.includes(r.picked)) {
    ctx.addIssue({ code: "custom", path: ["picked"],
      message: "the pick is one of the options shown" });
  }
});
export type MarketingShownOptions = z.infer<typeof MarketingShownOptions>;

/** What a site says it showed; the client and time come with the keep. */
export type MarketingShownInput = {
  order: string; step: string; shown: readonly string[];
  picked: string | null;
};

/** The store key: the showing, and a short hash of its content so two
 * different showings in one instant are two records, and the same one
 * twice is one. */
export const marketingShownOptionsKey = (r: MarketingShownOptions) =>
  `${r.order}/${r.step}/${r.at}/${marketingSha256(JSON.stringify(
    [r.shown, r.picked])).slice(0, 8)}`;

/** A valid record of a showing; throws, saying why, when it is not. */
export function marketingShownOptions(client: string,
  i: MarketingShownInput, at: string): MarketingShownOptions {
  const p = MarketingShownOptions.safeParse({ client, order: i.order,
    step: i.step, shown: [...i.shown], picked: i.picked, at });
  if (!p.success) {
    throw new Error("the shown options are not valid: " + p.error.issues
      .slice(0, 3).map((x) => `${x.path.join(".")} ${x.message}`)
      .join("; "));
  }
  return p.data;
}

/** Files a showing. The same showing filed twice is one record; a
 * refusal is returned, never swallowed. */
export async function marketingKeepShownOptions(tx: MarketingStoreOps,
  client: string, i: MarketingShownInput, at: string) {
  const rec = marketingShownOptions(client, i, at);
  const w = await tx.create(client, "shown-options", rec);
  return w.ok || w.code === "exists" ? { ok: true as const, record: rec }
    : w;
}

/** Every showing kept for an order, oldest first, of one step or all. */
export async function marketingShownOptionsOf(tx: MarketingStoreOps,
  client: string, order: string, step?: string) {
  const l = await tx.list(client, "shown-options", (r) =>
    r.order === order && (step === undefined || r.step === step));
  if (!l.ok) return l;
  return { ok: true as const, records: l.records.map((v) => v.record)
    .sort((a, b) => a.at.localeCompare(b.at)) };
}

/** The ids ever shown in a list of showings. */
export const marketingEverShown = (rows: readonly MarketingShownOptions[]) =>
  [...new Set(rows.flatMap((r) => r.shown))];

type Body = Record<string, unknown> | undefined;
const rows = (v: unknown): Record<string, unknown>[] =>
  Array.isArray(v) ? v.filter((x): x is Record<string, unknown> =>
    typeof x === "object" && x !== null) : [];
const strs = (v: unknown): string[] => Array.isArray(v)
  ? v.filter((x): x is string => typeof x === "string") : [];
const idOf = (v: unknown) => typeof v === "string" ? v : null;
/** A route's name as an option id: letters and digits, dashes between. */
const slugOf = (v: unknown) => {
  const t = typeof v === "string" ? v.normalize("NFKD")
    .replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    .slice(0, 80) : "";
  return t === "" ? null : t;
};
const sub = (b: Body, key: string) => b?.[key] as Body;

/** The motion choices a client is shown (LEDGER 4lo): always these. */
const MOTION = ["live-3d", "film", "made-3d"];
/** The tiers a recommendation shows (LEDGER 4kc); `none` is the client's
 * to take. */
const TIERS = ["lean", "standard", "ambitious"];

type Shown = { step: string; shown: string[]; picked: string | null };
type Reader = (b: Body) => Shown | null;

/** What each document that shows options shows, read from its body: the
 * option ids and the pick, where it has one. */
export const MARKETING_OPTION_DOCUMENTS: Record<string, Reader> = {
  // The owner (our own site) sees the concepts that passed review; a
  // concept the owner drops stays in this set.
  "website-concept": (b) => {
    const shown = rows(b?.landingConcepts).filter((c) =>
      c.status !== "rejected").map((c) => idOf(c.id)!).filter(Boolean);
    return shown.length > 0 ? { step: "website-concept", shown,
      picked: null } : null;
  },
  // The pictures the client (or the owner) sees: the shortlist, else all.
  "website-concept-pictures": (b) => {
    const pick = sub(b, "clientPick");
    const given = strs(b?.shortlist);
    const all = rows(b?.pictures).map((p) => idOf(p.concept)!)
      .filter(Boolean);
    const shown = given.length > 0 ? given : all;
    const picked = idOf(pick?.pick);
    return shown.length > 0 ? { step: "website-concept-pictures",
      shown: [...new Set([...shown, ...(picked ? [picked] : [])])],
      picked } : null;
  },
  // Two routes shown of the three built; the third is kept beside them.
  "logo-routes": (b) => {
    const shown = rows(b?.routes).map((r) => slugOf(r.name)!)
      .filter(Boolean);
    const built = strs(sub(b, "built")?.names).map((n) => slugOf(n)!)
      .filter(Boolean);
    return shown.length > 0 ? { step: "logo-routes",
      shown: [...new Set([...shown, ...built])],
      picked: slugOf(sub(b, "choice")?.chosen) } : null;
  },
  "website-motion-choice": (b) => {
    const m = idOf(sub(b, "choice")?.motion);
    return { step: "website-motion-choice", shown: MOTION, picked:
      m !== null && MOTION.includes(m) ? m : null };
  },
  "agency-recommendation": (b) => {
    const shown = rows(b?.tiers).map((t) => idOf(t.tier)!).filter(Boolean);
    return { step: "agency-recommendation",
      shown: shown.length > 0 ? shown : TIERS, picked: null };
  },
};

/** The showing a submitted document makes, or null when its artifact
 * shows no options or this version has none yet. */
export function marketingShownByDocument(artifact: string,
  body: unknown, order: string): MarketingShownInput | null {
  const read = MARKETING_OPTION_DOCUMENTS[artifact];
  const s = read?.(body as Body);
  return s ? { order, ...s } : null;
}

/** What the client's choice of a tier adds: the tiers shown and the one
 * taken, or none when the client buys nothing. */
export const marketingTierChoice = (order: string,
  tiers: readonly string[], tier: string): MarketingShownInput => ({
  order, step: "agency-recommendation",
  shown: [...(tiers.length > 0 ? tiers : TIERS), "none"],
  picked: tier });
