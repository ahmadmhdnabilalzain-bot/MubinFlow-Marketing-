import type { z } from "zod";
import { MarketingArtifactId } from "./marketing-org";
import {
  MARKETING_SECTIONS_CONVERT,
  MARKETING_STAGE_CONVERT,
} from "./marketing-stage-convert";
import {
  MARKETING_SECTIONS_ONBOARDING,
  MARKETING_STAGE_ONBOARDING,
} from "./marketing-stage-onboarding";
import {
  MARKETING_SECTIONS_PLANNING,
  MARKETING_STAGE_PLANNING,
} from "./marketing-stage-planning";
import {
  MARKETING_SECTIONS_PRODUCTION,
  MARKETING_STAGE_PRODUCTION,
} from "./marketing-stage-production";
import {
  MARKETING_SECTIONS_REACH,
  MARKETING_STAGE_REACH,
} from "./marketing-stage-reach";
import {
  MARKETING_SECTIONS_RESULTS,
  MARKETING_STAGE_RESULTS,
} from "./marketing-stage-results";
import {
  MARKETING_SECTIONS_STRATEGY,
  MARKETING_STAGE_STRATEGY,
} from "./marketing-stage-strategy";

const SCHEMAS: Readonly<Record<string, z.ZodType>> = {
  ...MARKETING_STAGE_ONBOARDING,
  ...MARKETING_STAGE_STRATEGY,
  ...MARKETING_STAGE_PLANNING,
  ...MARKETING_STAGE_PRODUCTION,
  ...MARKETING_STAGE_REACH,
  ...MARKETING_STAGE_CONVERT,
  ...MARKETING_STAGE_RESULTS,
};

/** Template heading -> body key, for every registered artifact. */
export const MARKETING_SECTION_MAPS: Readonly<
  Record<string, Readonly<Record<string, string>>>
> = {
  ...MARKETING_SECTIONS_ONBOARDING,
  ...MARKETING_SECTIONS_STRATEGY,
  ...MARKETING_SECTIONS_PLANNING,
  ...MARKETING_SECTIONS_PRODUCTION,
  ...MARKETING_SECTIONS_REACH,
  ...MARKETING_SECTIONS_CONVERT,
  ...MARKETING_SECTIONS_RESULTS,
};

/** The artifact ids that have a schema. */
export const MARKETING_REGISTERED_IDS: readonly MarketingArtifactId[] =
  MarketingArtifactId.options.filter((id) => id in SCHEMAS);

/** The whole-document schema of an artifact id, or undefined. */
export function marketingSchemaFor(id: string): z.ZodType | undefined {
  return Object.hasOwn(SCHEMAS, id) ? SCHEMAS[id] : undefined;
}

/** The artifact ids with no schema yet: computed from the catalogue. */
export const MARKETING_SCHEMA_PENDING: readonly MarketingArtifactId[] =
  MarketingArtifactId.options.filter((id) => !(id in SCHEMAS));
