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
  return typeof entry === "object" && entry !== null
    && entry.approval !== null && major === true;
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
