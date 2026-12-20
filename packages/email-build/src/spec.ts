// The email an agent writes: plain JSON, no layout code. One list of
// blocks, one language, one subject. compile.ts turns it into the
// email-builder document; render.ts turns that into HTML.
import { z } from "zod";

const url = z.string().regex(/^(https:\/\/|mailto:|tel:|\{\{[a-z_]+\}\})/,
  { message: "links must be https, mailto, tel or a {{merge_tag}}" });
const align = z.enum(["start", "center", "end"]);

const heading = z.object({
  type: z.literal("heading"), text: z.string().min(1),
  level: z.enum(["h1", "h2", "h3"]).default("h2"),
  align: align.optional(),
}).strict();
const text = z.object({
  type: z.literal("text"), text: z.string().min(1),
  align: align.optional(),
}).strict();
const button = z.object({
  type: z.literal("button"), text: z.string().min(1), url,
  tone: z.enum(["primary", "accent"]).default("primary"),
  align: align.optional(),
}).strict();
const image = z.object({
  type: z.literal("image"), src: z.string().regex(/^https:\/\//),
  alt: z.string(), width: z.number().int().positive().max(600).optional(),
  link: url.optional(),
}).strict();
const divider = z.object({ type: z.literal("divider") }).strict();
const spacer = z.object({
  type: z.literal("spacer"), height: z.number().int().min(4).max(96)
    .default(24),
}).strict();
const footer = z.object({
  type: z.literal("footer"), text: z.string().min(1),
  brand: z.string().min(1).optional(),
  links: z.array(z.object({ text: z.string().min(1), url }).strict())
    .max(5).optional(),
  // Must hold the merge tag the sending tool fills in.
  unsubscribe: url,
}).strict();

const pic = z.string().regex(/^https:\/\//);
const header = z.object({
  type: z.literal("header"), brand: z.string().min(1),
  logo: pic.optional(),
  // A logo made for dark grounds; without it the logo sits on a light
  // chip in dark mode so it never vanishes.
  logoDark: pic.optional(),
  link: z.object({ text: z.string().min(1), url }).optional(),
}).strict();
const hero = z.object({
  type: z.literal("hero"), image: pic, alt: z.string(),
  // The picture's height at 600 px wide, to hold its space.
  imageHeight: z.number().int().positive().optional(),
  eyebrow: z.string().min(1).optional(), headline: z.string().min(1),
  text: z.string().min(1).optional(),
  button: z.object({ text: z.string().min(1), url }).optional(),
}).strict();
const feature = z.object({
  type: z.literal("feature"), image: pic.optional(), alt: z.string()
    .default(""),
  // The picture's height at 240 px wide, to hold its space.
  imageHeight: z.number().int().positive().optional(),
  eyebrow: z.string().min(1).optional(),
  title: z.string().min(1), text: z.string().min(1),
  link: z.object({ text: z.string().min(1), url }).optional(),
  // Picture on the reading end instead of the start.
  flip: z.boolean().default(false),
}).strict();
const stats = z.object({
  type: z.literal("stats"),
  items: z.array(z.object({ value: z.string().min(1),
    label: z.string().min(1) }).strict()).min(2).max(3),
}).strict();
const quote = z.object({
  type: z.literal("quote"), text: z.string().min(1),
  by: z.string().min(1).optional(),
}).strict();

const leaf = z.discriminatedUnion("type",
  [heading, text, button, image, divider, spacer]);
const columns = z.object({
  type: z.literal("columns"),
  columns: z.array(z.array(leaf).min(1)).min(2).max(3),
}).strict();

export const blockSchema = z.union([leaf, columns, footer, header, hero,
  feature, stats, quote]);
export const emailSchema = z.object({
  lang: z.enum(["en", "ar"]),
  subject: z.string().min(1).max(150),
  preheader: z.string().max(200).optional(),
  blocks: z.array(blockSchema).min(1).max(60),
}).strict();

export type Block = z.infer<typeof blockSchema>;
export type Leaf = z.infer<typeof leaf>;
export type Premium = Extract<Block, { type: "header" | "hero"
  | "feature" | "stats" | "quote" }>;
export type EmailSpec = z.input<typeof emailSchema>;
export type EmailParsed = z.output<typeof emailSchema>;

export function parseEmail(raw: unknown): EmailParsed {
  const r = emailSchema.safeParse(raw);
  if (!r.success) {
    throw new Error("email refused: " + r.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
  }
  return r.data;
}
