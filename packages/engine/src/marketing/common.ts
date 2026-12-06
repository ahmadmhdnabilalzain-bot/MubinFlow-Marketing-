import {
  MARKETING_ARTIFACTS,
  MARKETING_LIFECYCLE,
  MARKETING_SCREENS,
  MARKETING_SERVICES,
} from "@payroll/contract";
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
};

/** One row of `MARKETING_LIFECYCLE`, typed loosely for lookups. */
export type MarketingLifecycleRow = {
  needs: readonly MarketingNeed[];
  needsV2?: readonly MarketingNeed[];
  needsWhen?: readonly MarketingNeed[];
  clientApproval: "always" | "none" | "unless-standing";
  release: boolean;
  cadence?: string;
  releasedBy?: "person" | "show";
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

/** The ISO week (`YYYY-Www`) of a calendar date, or null when the
 * text is not a real date. Pure: no clock is read. */
export function marketingIsoWeek(date: unknown): string | null {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return null;
  }
  const t = Date.parse(`${date}T00:00:00Z`);
  const d = new Date(t);
  if (Number.isNaN(t) || d.toISOString().slice(0, 10) !== date) return null;
  const day = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - day + 3);
  const year = d.getUTCFullYear();
  const first = new Date(Date.UTC(year, 0, 4));
  const week = 1 + Math.round(((d.getTime() - first.getTime()) / 86_400_000
    - 3 + ((first.getUTCDay() + 6) % 7)) / 7);
  return `${year}-W${String(week).padStart(2, "0")}`;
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

/** The documents that lead to the first plan: every one the strategy
 * and plan screens list, and every one those need, through `needs` and
 * through the conditional needs whose condition holds, counting only
 * what is in scope and in the product (a need out of scope is no gate). */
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
  const todo = ["strategy", "plan"].flatMap((k) =>
    (screens[k]?.documents ?? []).map((d) => d.artifact)) as
    MarketingArtifactId[];
  const seen = new Set<MarketingArtifactId>();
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
      (w) => w.whenId !== undefined && f.conditions.includes(w.whenId))]) {
      todo.push(n.artifact);
    }
  }
  return seen;
}
