import {
  MARKETING_ARTIFACTS,
  MARKETING_LIFECYCLE,
} from "@payroll/contract";
import type { MarketingArtifactId } from "@payroll/contract";

/** One catalogue row of `MARKETING_ARTIFACTS`. */
export type MarketingCatalogueEntry = (typeof MARKETING_ARTIFACTS)[number];

/** One thing an artifact needs before work on it may start. */
export type MarketingNeed = {
  artifact: MarketingArtifactId;
  status: "draft" | "signed-off";
  version?: string;
  clientApproved?: boolean;
  when?: string;
};

/** One row of `MARKETING_LIFECYCLE`, typed loosely for lookups. */
export type MarketingLifecycleRow = {
  needs: readonly MarketingNeed[];
  needsV2?: readonly MarketingNeed[];
  needsWhen?: readonly MarketingNeed[];
  clientApproval: "always" | "none" | "unless-standing";
  release: boolean;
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
  return MARKETING_ARTIFACTS.find((a) => a.id === id);
}

/** The lifecycle row of an artifact, or undefined when not listed. */
export function marketingLifecycleRow(
  id: MarketingArtifactId,
): MarketingLifecycleRow | undefined {
  const rows = MARKETING_LIFECYCLE as unknown as Record<
    string,
    MarketingLifecycleRow
  >;
  return rows[id];
}

/** True when the catalogue asks for an approval on this artifact. */
export function marketingApprovalRequired(
  entry: MarketingCatalogueEntry,
  major: boolean,
): boolean {
  return entry.approval !== null && major;
}
