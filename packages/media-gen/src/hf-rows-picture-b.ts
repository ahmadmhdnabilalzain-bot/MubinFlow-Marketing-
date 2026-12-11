// Higgsfield picture rows added in round 8 (HA1), read on 2026-12-11.
// GPT Image 2.6, Seedream 5.5 and Nano Banana 3 are named by the study
// (`docs/benchmarks/higgsfield/image-main-models.md`, read 2026-12-10)
// from the connector's catalogue. The console's model list
// (https://dash.higgsfield.ai/api/v2/catalog-models/, 45 entries, all
// pages) and the pages for developers (https://docs.higgsfield.ai/docs/
// models/image-generation.md) do not list them, so there is no endpoint
// id and no request schema: a row would be a guess. They are recorded
// in `HF_NOT_SERVED` (`hf-listed.ts`) instead, and this list stays
// empty until the API serves them.
import type { HfModel } from "./hf-types";

export const HF_PICTURES_B: readonly HfModel[] = [];
