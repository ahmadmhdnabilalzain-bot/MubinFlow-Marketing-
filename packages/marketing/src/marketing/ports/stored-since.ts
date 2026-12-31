// What the version on main wrote that today's schemas no longer take
// (LEDGER 5di): tiers, plan approvals, the study fee and its credit,
// boosting lines, three standing releases and some talk channels. A
// removed key is dropped on reading; a record that is itself removed work
// is not read. The stored bytes are not touched.
import { MARKETING_ACTION_CLASSES } from "@payroll/contract";

type Held = Record<string, unknown>;
const held = (r: unknown): Held => (r !== null && typeof r === "object"
  && !Array.isArray(r) ? r as Held : {});
const words = (s: string) => new Set(s.split(" "));

/** Keys that left a record, by collection. */
const KEYS: Record<string, string> = {
  "intake-chat": "followedUp directionPicked",
  "period-budget": "via",
  "job-floor": "guidelines",
  "piece-reservation": "planApproval",
  consult: "was settledBy",
  "signup-order": "tier creditFils creditFrom creditedTo orderedServices",
  "signup-invoice": "creditFils creditFrom",
};
const RELEASES = words("budget-and-bid-limits budget-move-limits "
  + "released-paid-plan");
const CHANNELS = words("floor-guide read-back-page");
const SERVICES = words("paid paid-search search-keywords");

function without(record: unknown, keys: string): unknown {
  const gone = words(keys);
  const all = Object.entries(held(record));
  return all.some(([k]) => gone.has(k))
    ? Object.fromEntries(all.filter(([k]) => !gone.has(k))) : record;
}

/** `record` with `change` made to the value under `key`, if any. */
function under(record: unknown, key: string,
  change: (v: unknown) => unknown): unknown {
  const r = held(record);
  if (!Object.hasOwn(r, key)) return record;
  const now = change(r[key]);
  return now === r[key] ? record : { ...r, [key]: now };
}

const each = (change: (v: unknown) => unknown) => (v: unknown) => {
  if (!Array.isArray(v)) return v;
  const now = v.map(change);
  return now.every((x, i) => x === v[i]) ? v : now;
};

/** A line of content pieces or of boosting is read as a service line:
 * what was bought and paid stays as it was. */
function line(v: unknown): unknown {
  const { kind } = held(v);
  return kind === "content" || kind === "boosting"
    ? without({ ...held(v), kind: "service" }, "taxNote") : v;
}

/** A point filed before it had parts said it in `text`. */
function point(v: unknown): unknown {
  const { text, ...rest } = held(v);
  return typeof text === "string" && rest["wrong"] === undefined
    ? { ...rest, wrong: text } : v;
}

const envelope = (e: unknown) => under(under(e, "ledger", each(point)),
  "reviews", each((r) => under(r, "points", each(point))));

/** Targets were worked out for three tiers: those of the one chosen are
 * the targets. With none chosen there are no rows: none is guessed. */
function targets(record: unknown): unknown {
  const { tiers, chosen, ...rest } = held(record);
  if (!Array.isArray(tiers)) return record;
  const t = held(tiers.length === 1 ? tiers[0]
    : tiers.find((x) => held(x)["tier"] === chosen));
  return { ...rest, rows: t["rows"] ?? [],
    noBasisYet: t["noBasisYet"] ?? [],
    ...(t["workings"] ? { workings: t["workings"] } : {}) };
}

const SHAPES: Record<string, (r: unknown) => unknown> = {
  targets,
  "intake-chat": (r) => under(r, "study", (s) =>
    under(without(s, "findings"), "site",
      (x) => without(x, "findings"))),
  "operator-settings": (r) => under(r, "settings",
    (s) => without(s, "studyFee")),
  "signup-order": (r) => under(r, "lines", each(line)),
  "signup-invoice": (r) => under(r, "lines", each(line)),
  document: (r) => under(r, "envelope", envelope),
};

/** The record with what left it since main taken out or renamed. */
export function marketingReadSince(collection: string,
  record: unknown): unknown {
  const keys = KEYS[collection];
  const now = keys ? without(record, keys) : record;
  return SHAPES[collection]?.(now) ?? now;
}

const study = (r: Held) => Array.isArray(r["lines"])
  && r["lines"].every((l) => held(l)["kind"] === "study");

/** Work that is no longer done, by collection. */
const REMOVED: Record<string, (r: Held) => boolean> = {
  "standing-release": (r) => RELEASES.has(String(r["kind"])),
  charge: (r) => held(r["for"])["kind"] === "plan",
  "held-payment": (r) => Object.hasOwn(r, "plan"),
  consult: (r) => CHANNELS.has(String(r["channel"])),
  "intake-chat": (r) => SERVICES.has(String(r["service"])),
  "signup-order": study,
  "signup-invoice": study,
};

export const marketingRemovedSince = (collection: string,
  record: unknown): boolean =>
  REMOVED[collection]?.(held(record)) ?? false;

/** An action a standing release allowed when its class still had one:
 * it is kept and read as it was allowed. */
export function marketingAllowedThen(collection: string,
  record: unknown): boolean {
  if (collection !== "action") return false;
  const r = held(record);
  return held(r["allowedBy"])["by"] === "standing"
    && !MARKETING_ACTION_CLASSES.find((c) => c.id === r["classId"])
      ?.standing;
}
