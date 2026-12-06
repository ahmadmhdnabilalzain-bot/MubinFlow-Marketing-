import type { z } from "zod";
import { MarketingArtifactId } from "./marketing-org";
import { MARKETING_STAGE_CONVERT } from "./marketing-stage-convert";
import { MARKETING_STAGE_ONBOARDING } from "./marketing-stage-onboarding";
import { MARKETING_STAGE_PLANNING } from "./marketing-stage-planning";
import { MARKETING_STAGE_PRODUCTION } from "./marketing-stage-production";
import { MARKETING_STAGE_REACH } from "./marketing-stage-reach";
import { MARKETING_STAGE_RESULTS } from "./marketing-stage-results";
import { MARKETING_STAGE_STRATEGY } from "./marketing-stage-strategy";

/** The seven stage maps, by the file that holds each. */
export const MARKETING_STAGE_MAPS = {
  onboarding: MARKETING_STAGE_ONBOARDING,
  strategy: MARKETING_STAGE_STRATEGY,
  planning: MARKETING_STAGE_PLANNING,
  production: MARKETING_STAGE_PRODUCTION,
  reach: MARKETING_STAGE_REACH,
  convert: MARKETING_STAGE_CONVERT,
  results: MARKETING_STAGE_RESULTS,
} as const;

/** Artifact id -> entry, merged from the seven stage maps. */
export const MARKETING_REGISTRY = {
  ...MARKETING_STAGE_ONBOARDING,
  ...MARKETING_STAGE_STRATEGY,
  ...MARKETING_STAGE_PLANNING,
  ...MARKETING_STAGE_PRODUCTION,
  ...MARKETING_STAGE_REACH,
  ...MARKETING_STAGE_CONVERT,
  ...MARKETING_STAGE_RESULTS,
} as const;

type Registry = typeof MARKETING_REGISTRY;

/** The whole-document schema of a registered artifact id. */
export function marketingSchemaFor<Id extends keyof Registry>(
  id: Id,
): Registry[Id]["schema"];
/** Any other string: the schema if registered, else undefined. */
export function marketingSchemaFor(id: string): z.ZodType | undefined;
export function marketingSchemaFor(id: string): z.ZodType | undefined {
  return Object.hasOwn(MARKETING_REGISTRY, id)
    ? (MARKETING_REGISTRY as Record<string, { schema: z.ZodType }>)[id]
      ?.schema
    : undefined;
}

/** The artifact ids with no schema yet: computed from the catalogue. */
export const MARKETING_SCHEMA_PENDING: readonly MarketingArtifactId[] =
  MarketingArtifactId.options.filter(
    (id) => !Object.hasOwn(MARKETING_REGISTRY, id));
