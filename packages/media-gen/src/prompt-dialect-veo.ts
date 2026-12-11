// Veo 3.1: one shot per clip, lengths 4, 6 or 8 seconds, ratios 16:9
// and 9:16 only; both are enforced from the limits table, so the
// dialect adds only the field names the shared plain form already has.
import { plain } from "./prompt-dialect-plain";

export const veo = plain("veo");
