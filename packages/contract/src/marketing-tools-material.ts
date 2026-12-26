// `order_pictures`: the one tool that gets the order's pictures, by
// walking the client's own site or app, from its store page, from a
// recording or from an upload. Every road files the same way, with
// source, date, permission and what it shows.
import { z } from "zod";
import { MarketingClientId } from "./marketing-product-ids";
import { text, Timestamp } from "./primitives";
import {
  boundedText, MARKETING_PATH_CHARS, MARKETING_URL_CHARS,
} from "./marketing-bounds";

/** Who may call them. */
export const MARKETING_MATERIAL_CALLERS = ["client-onboarding",
  "graphic-designer", "creative-director", "cro-specialist",
  "marketing-strategist", "web-developer"] as const;

const why = text(3, 300);
const slug = z.string().regex(/^[a-z0-9][a-z0-9-]{0,60}$/,
  "lower-case words joined by hyphens");
const shows = text(3, 300);
/** What one who read the client's words says they were (consent is
 * never assumed: a yes is said). The code checks what it can. */
export const MarketingClientWord = z.strictObject({
  answer: z.enum(["yes", "no", "unclear"]).describe("yes: the client "
    + "plainly agreed to exactly this; no: they refused; unclear: "
    + "anything else, such as a doubt, a part, a condition or an answer "
    + "to another question"),
  // bound: guard: a chat message, or what was asked in one
  words: text(1, 4000).describe("the client's whole message, as typed, "
    + "never a part of it"),
  // bound: guard: the question quoted, not the whole chat
  question: text(1, 600).describe("the words of the message of ours it "
    + "answers, which asked about this very thing"),
});
export type MarketingClientWord = z.infer<typeof MarketingClientWord>;
/** The answer about one material and one use of it. */
const clientSaid = MarketingClientWord.extend({
  material: z.string().min(1).max(MARKETING_URL_CHARS).describe("the "
    + "one thing asked about: the `name` for keep, the `address` for "
    + "store, the `file` for upload"),
  use: z.enum(["keep", "store", "upload"]).describe("the `do` it was "
    + "asked for"),
});
/** A box over a person's name or a figure, in the pixels of the
 * picture you were shown. */
const box = z.strictObject({ x: z.number().int().min(0).max(20000),
  y: z.number().int().min(0).max(20000),
  w: z.number().int().min(1).max(20000),
  h: z.number().int().min(1).max(20000) });
// bound: guard: stops a runaway list of covers
const names = z.array(box).max(40).optional();
// bound: url: the longest address the tool opens
const address = z.string().min(8).max(MARKETING_URL_CHARS);

/** One tool for all of it: `do` says which.
 * Walk: open, press, choose, scroll, back, keep, end; `store`: the app
 * store page. `sheet` and `still` (frames of a recording) are refused:
 * no Claude call sees them (LEDGER 4ox). An upload: `look` shows
 * it, `upload` files it. */
export const MarketingOrderPicturesInput = z.strictObject({
  do: z.enum(["open", "press", "choose", "scroll", "back", "keep", "end",
    "store", "sheet", "still", "look", "upload"]),
  why,
  address: address.optional(),
  file: boundedText(1, MARKETING_PATH_CHARS, "path").optional(),
  n: z.number().int().min(1).max(100).optional(),
  value: text(1, 100).optional(),
  to: z.enum(["down", "up"]).optional(),
  size: z.enum(["desktop", "phone"]).optional(),
  lang: z.enum(["en", "ar"]).optional(),
  name: slug.optional(), shows: shows.optional(),
  /** Which of the order's products it shows, as the order names it. */
  product: text(1, 120).optional(),
  clientSaid: clientSaid.optional(), names,
});
export type MarketingOrderPicturesInput =
  z.infer<typeof MarketingOrderPicturesInput>;

/** One picture filed as the order's material. Key: the client's name
 * for it. */
export const MarketingWebMaterial = z.strictObject({
  client: MarketingClientId,
  name: slug,
  ref: boundedText(1, MARKETING_PATH_CHARS, "path"),
  from: z.enum(["walk", "store", "video", "upload"]),
  /** The address, the listing or the client's file it came from. */
  // bound: url: the longest address the tool opens
  source: z.string().min(1).max(MARKETING_URL_CHARS),
  date: Timestamp,
  /** `client: <the client's own words>`. */
  permission: text(8, 700),
  shows,
  product: text(0, 120).nullable(),
  width: z.number().int().min(1), height: z.number().int().min(1),
  // bound: guard: one entry for each kind of thing covered
  covered: z.array(text(0, 60)).max(12),
});
export type MarketingWebMaterial = z.infer<typeof MarketingWebMaterial>;

/** What the client last answered about one material and one use of
 * it: a yes counts for that alone, and a no stands until a later
 * message says otherwise. Key: the material's print and the use. */
export const MarketingClientWordOnFile = z.strictObject({
  client: MarketingClientId,
  // bound: url: the longest address the tool opens
  material: z.string().min(1).max(MARKETING_URL_CHARS),
  use: clientSaid.shape.use,
  answer: MarketingClientWord.shape.answer,
  words: MarketingClientWord.shape.words,
  question: MarketingClientWord.shape.question,
  /** The place of that message in the chat: later is higher. */
  turn: z.number().int().min(0),
  date: Timestamp,
});

/** One move of a walk: what was done, why, and what was seen. */
export const MarketingWalkStep = z.strictObject({
  client: MarketingClientId,
  // bound: id
  task: z.string().min(1).max(120),
  // bound: id
  id: z.string().min(1).max(60),
  at: Timestamp,
  move: text(1, 20),
  what: text(0, 200),
  why,
  status: z.enum(["ok", "refused", "stopped"]),
  note: text(0, 300).nullable(),
  // bound: url: the longest address the tool opens
  url: z.string().max(MARKETING_URL_CHARS),
  ref: boundedText(1, MARKETING_PATH_CHARS, "path").nullable(),
});
export type MarketingWalkStep = z.infer<typeof MarketingWalkStep>;
