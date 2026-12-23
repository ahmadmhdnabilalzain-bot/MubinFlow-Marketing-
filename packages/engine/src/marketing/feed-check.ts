// Checks a read feed against the Google Merchant Center and Meta
// catalogue rules in feed-rules.ts and lists each fault with its
// row, field and rule. Prices are read as a number and a three-letter
// code; the UAE target country (AE) must sell in AED, and
// one feed carries one currency (Meta's reference says so; Google asks
// for the currency of the target country). Image sizes are not in a
// feed: the caller passes what it measured, and an image not
// measured is reported as such, never passed.
import { MARKETING_RUNAWAY_ITEMS } from "@payroll/contract";
import { z } from "zod";
import { amRead, amRefuse } from "./admath-input";
import type { MarketingAdMathRefusal } from "./admath-input";
import { marketingReadFeed } from "./feed-read";
import type { MarketingFeedRead } from "./feed-read";
import { MARKETING_FEED_CURRENCY, MARKETING_FEED_RULES,
  MARKETING_FEED_TARGETS } from "./feed-rules";
import type { MarketingFeedRule, MarketingFeedTarget } from "./feed-rules";

const Size = z.strictObject({ width: z.number().int().positive(),
  height: z.number().int().positive(),
  bytes: z.number().int().positive().optional() });
const Input = z.strictObject({
  // bound: guard: one feed read in memory
  text: z.string().min(1).max(5_000_000),
  format: z.enum(["csv", "tsv", "xml"]).optional(),
  targets: z.array(z.enum(MARKETING_FEED_TARGETS))
    .min(1).max(MARKETING_RUNAWAY_ITEMS)
    .default(["google", "meta"]),
  country: z.enum(["AE"]).optional(),
  /** Measured size of each image, keyed by its URL. */
  images: z.record(z.string(), Size).optional(),
  /** The day of the check, YYYY-MM-DD, for the dated image rule; with
   * none passed, today in the UAE. */
  today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});
/** What a feed check takes. */
export type MarketingFeedCheckInput = z.input<typeof Input>;

/** One fault: where, what, and which rule says so. */
export type MarketingFeedFault = { target: MarketingFeedTarget | "both";
  row: number; field: string; code: string;
  severity: "error" | "warning"; message: string };

/** The result of a feed check. */
export type MarketingFeedCheck = { ok: true; rows: number;
  faults: MarketingFeedFault[]; errors: number; warnings: number;
  pass: boolean; note: string };

type Ctx = { target: MarketingFeedTarget; rule: MarketingFeedRule;
  out: MarketingFeedFault[]; row: number;
  f: Record<string, string> };

function add(c: Ctx, field: string, code: string, message: string,
  severity?: "error" | "warning"): void {
  c.out.push({ target: c.target, row: c.row, field, code,
    severity: severity ?? c.rule.severity, message });
}

const PRICE = /^(\d+(?:\.\d+)?)\s([A-Z]{3})$/;
/** Reads "12.50 AED" into its parts, or null. */
export function marketingFeedPrice(v: string):
  { amount: number; currency: string } | null {
  const m = PRICE.exec(v.trim());
  return m ? { amount: Number(m[1]), currency: m[2] ?? "" } : null;
}

function text(c: Ctx, field: string, max: number): void {
  const v = c.f[field] ?? "";
  if (v === "") return;
  if (v.length > max) {
    add(c, field, "too-long", `${field} is ${v.length} characters; `
      + `the limit is ${max}`, "error");
  }
}

function url(c: Ctx, field: string): void {
  const v = c.f[field] ?? "";
  if (v !== "" && !/^https?:\/\/\S+$/.test(v)) {
    add(c, field, "bad-url", `${field} must start with http:// or `
      + "https:// and hold no spaces", "error");
  }
}

function money(c: Ctx, field: string, want: string | undefined,
  seen: Set<string>): void {
  const v = c.f[field] ?? "";
  if (v === "") return;
  const p = marketingFeedPrice(v);
  if (!p) {
    add(c, field, "bad-price", `${field} "${v}" is not a number, a `
      + "space and a three-letter currency code, like 12.50 AED",
    "error");
    return;
  }
  seen.add(p.currency);
  if (p.amount === 0 && field === "price") {
    add(c, field, "zero-price", "the price is nought", "error");
  }
  if (want && p.currency !== want) {
    add(c, field, "wrong-currency", `${field} is in ${p.currency}; `
      + `a UAE feed sells in ${want}`,
    "error");
  }
}

function enums(c: Ctx): void {
  const a = (c.f.availability ?? "").toLowerCase();
  if (a !== "" && !c.rule.availability.includes(a)) {
    add(c, "availability", "bad-availability", `"${c.f.availability}"`
      + ` is not one of: ${c.rule.availability.slice(0, 4).join(", ")}`,
    "error");
  }
  const k = (c.f.condition ?? "").toLowerCase();
  if (k !== "" && !c.rule.conditions.includes(k)) {
    add(c, "condition", "bad-condition", `"${c.f.condition}" is not `
      + `one of: ${c.rule.conditions.join(", ")}`, "error");
  }
  if (c.target === "google" && a === "preorder"
    && !c.f.availability_date) {
    add(c, "availability_date", "missing", "a preorder item needs its "
      + "availability_date", "error");
  }
}

const uaeToday = () =>
  new Date(Date.now() + 4 * 3_600_000).toISOString().slice(0, 10);

function image(c: Ctx, input: z.infer<typeof Input>): void {
  const u = c.f.image_link ?? "";
  if (u === "" || !/^https?:\/\//.test(u)) return;
  const s = input.images?.[u];
  if (!s) {
    add(c, "image_link", "size-unknown", "the image's size was not "
      + "measured, so the 500 by 500 rule is not checked", "warning");
    return;
  }
  const from = c.rule.imageFrom;
  const live = from === null || (input.today ?? uaeToday()) >= from;
  if (Math.min(s.width, s.height) < c.rule.imageMin) {
    add(c, "image_link", "image-small", `the image is ${s.width} by `
      + `${s.height}; the minimum is ${c.rule.imageMin} by `
      + `${c.rule.imageMin}${live ? "" : " (enforced from " + from + ")"}`,
    live ? "error" : "warning");
  }
  const max = c.rule.imageMaxBytes;
  if (max !== null && s.bytes !== undefined && s.bytes >= max) {
    add(c, "image_link", "image-heavy", `the image is ${s.bytes} bytes;`
      + ` it must be under ${max}`, "error");
  }
}

function identity(c: Ctx): void {
  const g = (c.f.gtin ?? "").replace(/[\s-]/g, "");
  if (g !== "" && !/^\d{8}$|^\d{12,14}$/.test(g)
    && !/^\d{10}$/.test(g)) {
    add(c, "gtin", "bad-gtin", "a GTIN is 8, 12, 13 or 14 digits (10 "
      + "for an old ISBN)", "error");
  }
  text(c, "brand", c.rule.brandMax);
  if (/^(n\/a|generic|no brand|does not exist)$/i.test(c.f.brand ?? "")) {
    add(c, "brand", "placeholder-brand", "leave brand empty rather "
      + "than a placeholder", "error");
  }
}

function checkRow(c: Ctx, input: z.infer<typeof Input>,
  seen: Set<string>): void {
  for (const k of c.rule.required) {
    if ((c.f[k] ?? "") === "") add(c, k, "missing", `${k} is empty`);
  }
  text(c, "id", c.rule.idMax);
  text(c, "title", c.rule.titleMax);
  text(c, "description", c.rule.descriptionMax);
  url(c, "link"); url(c, "image_link");
  const want = input.country
    ? MARKETING_FEED_CURRENCY[input.country] : undefined;
  money(c, "price", want, seen); money(c, "sale_price", want, seen);
  enums(c); image(c, input); identity(c);
}

function whole(read: MarketingFeedRead, seen: Set<string>,
  out: MarketingFeedFault[]): void {
  const ids = new Map<string, number>();
  for (const r of read.rows) {
    const id = r.fields.id ?? "";
    const first = ids.get(id);
    if (id !== "" && first !== undefined) {
      out.push({ target: "both", row: r.row, field: "id",
        code: "duplicate",
        severity: "error", message: `id "${id}" repeats row ${first}` });
    } else ids.set(id, r.row);
  }
  if (seen.size > 1) {
    out.push({ target: "both", row: 0, field: "price",
      code: "mixed-currency", severity: "error", message: "the feed "
      + `mixes currencies (${[...seen].sort().join(", ")}); keep one `
      + "currency per feed" });
  }
}

/** Reads a feed and checks it against each target's rules. Each fault
 * names its target, row (0 for the whole feed), field and rule; a
 * feed passes when it has no error. */
export function marketingCheckFeed(input: unknown):
  MarketingFeedCheck | MarketingAdMathRefusal {
  const r = amRead(Input, input);
  if (!r.ok) return r;
  const read = marketingReadFeed({ text: r.data.text,
    ...(r.data.format ? { format: r.data.format } : {}) });
  if (!read.ok) return amRefuse("invalid-request", read.message);
  const out: MarketingFeedFault[] = [];
  const seen = new Set<string>();
  for (const target of r.data.targets) {
    const rule = MARKETING_FEED_RULES[target];
    for (const row of read.rows) {
      checkRow({ target, rule, out, row: row.row, f: row.fields },
        r.data, seen);
    }
  }
  whole(read, seen, out);
  const errors = out.filter((x) => x.severity === "error").length;
  return { ok: true, rows: read.rows.length, faults: out, errors,
    warnings: out.length - errors, pass: errors === 0,
    note: "within the rules we hold; the platforms decide what they "
      + "accept" };
}
