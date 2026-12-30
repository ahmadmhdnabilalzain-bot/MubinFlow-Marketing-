import {
  MARKETING_ARTIFACTS,
  MARKETING_LIFECYCLE,
  MARKETING_SCREENS, MARKETING_SHOWN,
  MARKETING_SERVICES,
} from "@payroll/contract";
import { MarketingAgentId } from "@payroll/contract";
import type {
  MarketingArtifactId,
  MarketingServiceId,
} from "@payroll/contract";

/** One catalogue row of `MARKETING_ARTIFACTS`. */
export type MarketingCatalogueEntry = (typeof MARKETING_ARTIFACTS)[number];

/** One thing an artifact needs before work on it may start. */
export type MarketingNeed = {
  artifact: MarketingArtifactId;
  status: "draft" | "signed-off";
  version?: string;
  clientApproved?: boolean;
  when?: string;
  whenId?: string;
  holdsWhen?: string | readonly string[];
  /** Other documents that meet this need as it is: the need is met
   * when it, or any of these, is (each by its own status and key). */
  anyOf?: readonly MarketingNeed[];
  /** The document is another job of the client's (the logo job), so
   * the order's scope does not apply to it (LEDGER 4lu). */
  linked?: true;
};

/** One row of `MARKETING_LIFECYCLE`, typed loosely for lookups. */
export type MarketingLifecycleRow = {
  needs: readonly MarketingNeed[];
  needsV2?: readonly MarketingNeed[];
  needsWhen?: readonly MarketingNeed[];
  /** Inputs cited when they exist and never required (LEDGER 4lm). */
  cites?: readonly MarketingNeed[];
  /** The document is made only where this condition holds; else it is
   * skipped by rule (live 3D is made in the build). */
  onlyWhen?: { when: string; whenId: string;
    holdsWhen: string | readonly string[] };
  /** The order is paid before the document starts (LEDGER 4lo); a
   * job recorded as our own site is exempt. */
  needsPaid?: true;
  /** The job's brand source is recorded and met before the document
   * starts: an existing brand confirmed, or none (LEDGER 4lu). */
  needsBrandSource?: true;
  /** Brief fields the document needs known before it may start. */
  needsFields?: readonly string[];
  /** Job records the document needs before it closes (LEDGER 4lo). */
  needsRecords?: readonly string[];
  /** No live answer is waited for (LEDGER 4ma): a single request of
   * the step goes through the batch endpoint, at about half price. */
  notLive?: true;
  clientApproval: "always" | "none" | "unless-standing";
  release: boolean;
  cadence?: string;
  /** A weekly or monthly kind's content: see the artifacts table. */
  holds?: "plan" | "record";
  /** `client` is the client's own release; `agent` is the named seat's
   * (LEDGER 4qp); `show` is a release by showing. Never a person of ours. */
  releasedBy?: "client" | "agent" | "show";
  releaseSeat?: string;
  waivedBy?: readonly string[];
};

/** A refused move: a code from the file's closed list, one sentence. */
export type MarketingRefusal<C extends string> = {
  ok: false;
  code: C;
  message: string;
};

/** Builds a refusal. */
export function marketingRefuse<C extends string>(
  code: C,
  message: string,
): MarketingRefusal<C> {
  return { ok: false, code, message };
}

/** The catalogue row of an artifact, or undefined when not listed. */
export function marketingCatalogueEntry(
  id: MarketingArtifactId,
): MarketingCatalogueEntry | undefined {
  return MARKETING_ARTIFACTS.find((a) => a.id === (id as unknown));
}

/** The lifecycle row of an artifact, or undefined when not listed. */
export function marketingLifecycleRow(
  id: MarketingArtifactId,
): MarketingLifecycleRow | undefined {
  const rows = MARKETING_LIFECYCLE as unknown as Record<
    string,
    MarketingLifecycleRow
  >;
  return typeof id === "string" && Object.hasOwn(rows, id)
    ? rows[id] : undefined;
}

/** True when the catalogue asks for an approval on this artifact. */
export function marketingApprovalRequired(
  entry: MarketingCatalogueEntry,
  major: boolean,
): boolean {
  try {
    return typeof entry === "object" && entry !== null
      && entry.approval !== null && major === true;
  } catch {
    return false;
  }
}

/** Parses a value at the door: `ok: false` for anything that does not
 * fit, and for a hostile object (a getter that throws, a Proxy). */
export function marketingParse<T>(
  schema: { safeParse(v: unknown): { success: true; data: T }
    | { success: false } },
  value: unknown,
): { ok: true; data: T } | { ok: false } {
  try {
    const r = schema.safeParse(value);
    return r.success ? { ok: true, data: r.data } : { ok: false };
  } catch {
    return { ok: false };
  }
}

const DAY_MS = 86_400_000;

/** A calendar date as a UTC time, or null when the text is not a real
 * date between 1970 and 2199 (a client's local date is never outside). */
function dateTime(date: unknown): number | null {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return null;
  }
  const t = Date.parse(`${date}T00:00:00Z`);
  const year = Number(date.slice(0, 4));
  if (Number.isNaN(t) || year < 1970 || year > 2199) return null;
  return new Date(t).toISOString().slice(0, 10) === date ? t : null;
}

/** True when the text is a real local date the engine can work with. */
export function marketingReadableDate(date: unknown): boolean {
  return dateTime(date) !== null;
}

/** The Thursday of the ISO week a date is in, as a UTC time. */
function thursday(t: number): number {
  const day = (new Date(t).getUTCDay() + 6) % 7;
  return t - day * DAY_MS + 3 * DAY_MS;
}

/** The ISO week (`YYYY-Www`) of a calendar date, or null when the
 * text is not a readable date. Pure: no clock is read. */
export function marketingIsoWeek(date: unknown): string | null {
  const t = dateTime(date);
  if (t === null) return null;
  const th = new Date(thursday(t));
  const year = th.getUTCFullYear();
  const jan1 = Date.UTC(year, 0, 1);
  const week = Math.floor((th.getTime() - jan1) / (7 * DAY_MS)) + 1;
  return `${year}-W${String(week).padStart(2, "0")}`;
}

/** The Thursday (`YYYY-MM-DD`) of the ISO week a day is in: a week is
 * filed under the period that holds its Thursday, which is the ISO rule
 * that gives a week to one year. */
export function marketingWeekThursday(date: unknown): string | null {
  const t = dateTime(date);
  return t === null ? null
    : new Date(thursday(t)).toISOString().slice(0, 10);
}

/** True when `by` is, or is written as, an agent id: compared after
 * trimming, NFKC and lower-casing, so no spelling passes as a person. */
export function marketingIsAgentName(by: unknown): boolean {
  try {
    if (typeof by !== "string") return false;
    const plain = by.normalize("NFKC").trim().toLowerCase();
    return (MarketingAgentId.options as readonly string[]).includes(plain);
  } catch {
    return false;
  }
}

/** The service an artifact belongs to, or undefined when none lists it. */
export function marketingServiceOf(
  id: MarketingArtifactId,
): MarketingServiceId | undefined {
  const list = MARKETING_SERVICES as unknown as readonly {
    id: MarketingServiceId;
    artifacts: readonly string[];
  }[];
  return list.find((s) => s.artifacts.includes(id as string))?.id;
}

/** A screen of the client's, by its key in `MARKETING_SCREENS`. */
export type MarketingScreenId = keyof typeof MARKETING_SCREENS;

/** The screen that lists an artifact among its documents, else the
 * queue, where a person releases what no screen names. */
export function marketingScreenOf(id: MarketingArtifactId):
  MarketingScreenId {
  const screens = MARKETING_SCREENS as unknown as Record<string,
    { documents?: readonly { artifact: string }[] }>;
  const hit = Object.keys(screens).find((k) =>
    screens[k]?.documents?.some((d) => d.artifact === (id as unknown)));
  return (hit ?? "queue") as MarketingScreenId;
}


/** The documents that lead to the first plan: every one the
 * recommendation and strategy screens list, every one the product
 * shows the client, and every one those need, through `needs` and
 * through the conditional needs whose condition holds, counting only
 * what is in scope and in the product (a need out of scope is no
 * gate). */
export function marketingPlanClosure(f: {
  scope: readonly string[]; conditions: readonly string[];
}): ReadonlySet<MarketingArtifactId> {
  try {
    return closureOf(f);
  } catch {
    return new Set();
  }
}

function closureOf(f: {
  scope: readonly string[]; conditions: readonly string[];
}): ReadonlySet<MarketingArtifactId> {
  const screens = MARKETING_SCREENS as unknown as Record<string,
    { documents?: readonly { artifact: string }[] }>;
  const todo = ["recommendation", "strategy"].flatMap((k) =>
    (screens[k]?.documents ?? []).map((d) => d.artifact))
    .concat(MARKETING_SHOWN) as MarketingArtifactId[];
  const seen = new Set<MarketingArtifactId>();
  // With no plan, work starts from the client's request.
  const held = [...f.conditions, "work-from-request"];
  const usable = (id: MarketingArtifactId) => {
    const s = marketingServiceOf(id);
    return s !== undefined && f.scope.includes(s)
      && marketingCatalogueEntry(id)?.inProduct === true;
  };
  while (todo.length > 0) {
    const id = todo.pop()!;
    if (seen.has(id) || !usable(id)) continue;
    seen.add(id);
    const row = marketingLifecycleRow(id);
    for (const n of [...(row?.needs ?? []), ...(row?.needsWhen ?? []).filter(
      (w) => w.whenId !== undefined && held.includes(w.whenId))]) {
      todo.push(n.artifact);
    }
  }
  return seen;
}

/** The verdict on advertising for a client's sector: the host derives it
 * from the client's profile. Until there is one, it is `unknown`. */
export type MarketingPaidAdvertising = "allowed" | "prohibited" | "unknown";

/** The services of paid media: the parts and what they are part of. */
function paidServices(): ReadonlySet<string> {
  const list = MARKETING_SERVICES as unknown as readonly {
    id: string; partOf?: string }[];
  return new Set(list.flatMap((s) => (s.partOf === undefined ? []
    : [s.id, s.partOf])));
}
const PAID = paidServices();

/** True when the document belongs to a paid service. */
export function marketingIsPaidArtifact(id: MarketingArtifactId): boolean {
  const s = marketingServiceOf(id);
  return s !== undefined && PAID.has(s);
}

/** Why paid services wait or are barred, or null when they may go on. */
export function marketingPaidReason(v: unknown): string | null {
  if (v === "allowed") return null;
  return v === "prohibited"
    ? "advertising is prohibited for this client's sector"
    : "the client's sector is not yet known";
}
