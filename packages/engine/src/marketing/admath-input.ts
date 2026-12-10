// Shared door of the ad maths: every input is read with zod, and what
// does not fit is refused with the first thing wrong, in one
// sentence. Nothing here reads a clock, a key or the network.
import { z } from "zod";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";

/** Every reason the ad maths refuse. */
export const MARKETING_ADMATH_CODES = [
  "invalid-request", "cannot-compute", "too-few-events",
  "unreadable-date", "out-of-order",
] as const;
/** A reason the ad maths refuse. */
export type MarketingAdMathCode = (typeof MARKETING_ADMATH_CODES)[number];
/** A refusal of the ad maths. */
export type MarketingAdMathRefusal = MarketingRefusal<MarketingAdMathCode>;

/** A money or count figure above nought. */
export const amPositive = z.number().positive();
/** A figure that may be nought. */
export const amNonNegative = z.number().min(0);
/** A share above nought and up to one (a rate, a margin). */
export const amFraction = z.number().gt(0).lte(1);

/** A low, middle and high figure, in that order. */
export const amRange = z.strictObject({
  low: amPositive, mid: amPositive, high: amPositive,
}).refine((r) => r.low <= r.mid && r.mid <= r.high,
{ message: "low, mid and high are in order, low the smallest" });

/** The refusal for an input that does not fit its schema. */
export function amRefuse(code: MarketingAdMathCode, message: string):
  MarketingAdMathRefusal {
  return marketingRefuse(code, message);
}

function issueLine(e: z.ZodError): string {
  const i = e.issues[0];
  if (!i) return "the input does not fit";
  const path = i.path.map(String).join(".") || "(input)";
  const said = i.code === "unrecognized_keys"
    ? `unknown keys: ${i.keys.length}` : i.message;
  return `${path}: ${said}`.slice(0, 200);
}

/** Reads an input, or refuses with the first thing wrong; a hostile
 * object (a getter that throws) is refused as well. */
export function amRead<S extends z.ZodType>(schema: S, value: unknown):
  { ok: true; data: z.infer<S> } | MarketingAdMathRefusal {
  try {
    const r = schema.safeParse(value);
    return r.success ? { ok: true, data: r.data }
      : amRefuse("invalid-request", issueLine(r.error));
  } catch {
    return amRefuse("invalid-request", "the input cannot be read");
  }
}

/** Two figures that agree within a rounding: the larger of `abs` and
 * `rel` of the bigger one. */
export function amClose(a: number, b: number, abs: number, rel: number):
  boolean {
  return Math.abs(a - b) <= Math.max(abs, rel * Math.max(Math.abs(a),
    Math.abs(b)));
}

/** A figure to two places, for the workings text. */
export const am2 = (n: number): string =>
  (Math.round(n * 100) / 100).toString();
