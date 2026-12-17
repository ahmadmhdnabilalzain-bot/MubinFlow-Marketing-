// The identity decision: what the designer signs, as data.
import { z } from "zod";

const hex = z.string().regex(/^#[0-9A-Fa-f]{6}$/);
const id = z.string().regex(/^[a-z0-9][a-z0-9-]*$/);
const cmyk = z.tuple([z.number().min(0).max(100), z.number().min(0).max(100),
  z.number().min(0).max(100), z.number().min(0).max(100)]);

export const colourSchema = z.object({
  id, name: z.string().min(1), hex, cmyk: cmyk.optional(),
  spot: z.string().min(1).optional(),   // e.g. a Pantone name
  role: z.enum(["primary", "secondary", "accent", "neutral"]),
});

const fill = id;
export const shapeSchema = z.union([
  z.object({ d: z.string(), fill }).strict(),
  z.object({ rect: z.tuple([z.number(), z.number(), z.number(),
    z.number()]), fill }).strict(),
  z.object({ circle: z.tuple([z.number(), z.number(), z.number()]),
    fill }).strict(),
  z.object({ polygon: z.array(z.tuple([z.number(), z.number()])).min(3),
    fill }).strict(),
]);

const textLine = z.object({
  text: z.string().min(1), font: id, colour: id,
}).strict();

// A drawn wordmark: outlines the designer made, in their own units
// (y down). capTop and baseline give the cap height to scale by.
const drawnLine = z.object({
  label: z.string().min(1),             // the word, for titles and alt text
  d: z.string().min(1), colour: id,
  capTop: z.number(), baseline: z.number(),
}).strict().refine((w) => w.baseline > w.capTop,
  { message: "baseline must be below capTop (y runs down)" });

const line = z.union([textLine, drawnLine]);
export type Line = z.infer<typeof line>;
export const isDrawn = (w: Line): w is z.infer<typeof drawnLine> =>
  "d" in w;

// A mark drawn for small sizes: used for output up to maxPx wide.
const master = z.object({
  id, maxPx: z.number().int().positive(),
  grid: z.number().positive(),
  shapes: z.array(shapeSchema).min(1),
  // Output sizes this master serves, whatever its maxPx says.
  serves: z.array(z.number().int().positive()).optional(),
  // May also draw the SVG favicon and the icon SVG layers.
  vector: z.boolean().optional(),
}).strict();
export type Master = z.infer<typeof master>;

const typeFamily = z.object({ heading: id, body: id }).strict();

export const identitySchema = z.object({
  name: z.string().min(1),
  slug: id,
  palette: z.array(colourSchema).min(2),
  ink: id,                 // the colour of the one-colour version
  paper: id,               // the colour of a light ground
  mark: z.object({
    grid: z.number().positive(),       // the mark is drawn on grid x grid
    shapes: z.array(shapeSchema).min(1),
  }).strict(),
  masters: z.array(master).optional(),  // size masters, small sizes
  wordmark: z.object({
    latin: line,
    arabic: line.optional(),
  }).strict(),
  // x, the clear-space unit, is a fraction of the mark's height.
  clearSpace: z.object({ unit: z.number().positive(),
    multiple: z.number().positive() }).strict(),
  minSize: z.object({ printMm: z.number().positive(),
    screenPx: z.number().positive(), iconPx: z.number().positive() }).strict(),
  lockups: z.object({
    gap: z.number().nonnegative(),         // mark to wordmark, in x
    padding: z.number().nonnegative().optional(), // artboard edge, in x
    wordmarkHeight: z.number().positive(), // capital height / mark height
  }).strict(),
  contrast: z.array(z.object({ text: id, background: id,
    use: z.enum(["text", "large-text", "graphic"]) }).strict()).min(1),
  type: z.object({ latin: typeFamily, arabic: typeFamily.optional() })
    .strict().optional(),     // none: "interface type not chosen yet"
  pngWidths: z.array(z.number().int().positive()).min(1),
  // Words for the guide's story, voice and imagery pages. Optional: the
  // guide never invents a story the designer did not sign.
  story: z.object({
    line: z.string().min(1), body: z.string().min(1),
    values: z.array(z.string().min(1)).min(2).max(5).optional(),
    voice: z.array(z.string().min(1)).min(2).max(5).optional(),
    imagery: z.array(z.string().min(1)).min(2).max(5).optional(),
  }).strict().optional(),
}).strict();

export type Identity = z.infer<typeof identitySchema>;
export type Colour = z.infer<typeof colourSchema>;

export const LOCKUPS = ["mark", "horizontal", "stacked", "arabic",
  "bilingual"] as const;
export type LockupName = (typeof LOCKUPS)[number];
export const VARIANTS = ["colour", "one-colour", "reversed", "black"] as const;
export type Variant = (typeof VARIANTS)[number];

export function parseIdentity(raw: unknown): Identity {
  const r = identitySchema.safeParse(raw);
  if (!r.success) {
    throw new Error("identity decision refused: " + r.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
  }
  return r.data;
}
