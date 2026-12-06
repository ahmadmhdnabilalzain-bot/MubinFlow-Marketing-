import type { z } from "zod";

/** One registered artifact: its schema, its section map and header keys. */
export interface MarketingEntry {
  /** The whole-document schema `{ envelope, body }`. */
  readonly schema: z.ZodType;
  /** Template `## ` heading -> the body key that holds it. */
  readonly sections: Readonly<Record<string, string>>;
  /** Body keys that hold header facts, with no `## ` heading. */
  readonly header: readonly string[];
}
