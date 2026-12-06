// The one id type of the marketing module: a UUID in lower case. The
// primitive `Id` also accepts upper and mixed case, so one id could be
// written two ways, and every key a service derives from it would be
// two different keys. The primitive mirrors the main product and stays
// as it is; the marketing records use this instead.
import { z } from "zod";
import { Id as PrimitiveId } from "./primitives";

/** A UUID in lower case, as `Id` but refusing upper or mixed case. */
export const MarketingId = PrimitiveId.refine((v) => v === v.toLowerCase(),
  { message: "an id is a lower-case UUID" });
/** The type of a marketing id: the same string as `Id`. */
export type MarketingId = z.infer<typeof PrimitiveId>;

/** Whether a value is a lower-case UUID. */
export function marketingIsId(v: unknown): v is string {
  return MarketingId.safeParse(v).success;
}

const UUID_SHAPED =
  /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;

/** True when no UUID-shaped part of the text has an upper-case letter.
 * For a reference that may be an id or a marker built from ids. */
export function marketingLowerIdsOnly(v: string): boolean {
  return (v.match(UUID_SHAPED) ?? []).every((m) => m === m.toLowerCase());
}
