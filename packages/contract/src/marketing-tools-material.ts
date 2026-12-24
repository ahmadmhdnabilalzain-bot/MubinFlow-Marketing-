// `order_pictures`: the one tool that gets the order's pictures, by
// walking the client's own site or app, from its store page, from a
// recording or from an upload. Every road files the same way, with
// source, date, permission and what it shows.
import { z } from "zod";
import { MarketingClientId } from "./marketing-product-ids";
import { Timestamp } from "./primitives";
import { MARKETING_URL_CHARS } from "./marketing-bounds";

/** Who may call them. */
export const MARKETING_MATERIAL_CALLERS = ["client-onboarding",
  "graphic-designer", "creative-director", "cro-specialist",
  "marketing-strategist", "web-developer"] as const;

const why = z.string().min(3).max(300);
const slug = z.string().regex(/^[a-z0-9][a-z0-9-]{0,60}$/,
  "lower-case words joined by hyphens");
const shows = z.string().min(3).max(300);
/** The client's own words saying yes, quoted from the chat. */
const clientYes = z.string().min(4).max(600);
/** A box over a person's name or a figure, in the pixels of the
 * picture you were shown. */
const box = z.strictObject({ x: z.number().int().min(0).max(20000),
  y: z.number().int().min(0).max(20000),
  w: z.number().int().min(1).max(20000),
  h: z.number().int().min(1).max(20000) });
const names = z.array(box).max(40).optional();
// bound: url: the longest address the tool opens
const address = z.string().min(8).max(MARKETING_URL_CHARS);

/** One tool for all of it: `do` says which.
 * Walk: open, press, choose, scroll, back, keep, end; `store`: the app
 * store page. A recording: `sheet` shows numbered stills; `still` with n
 * shows one, and with name and shows files it. An upload: `look` shows
 * it, `upload` files it. */
export const MarketingOrderPicturesInput = z.strictObject({
  do: z.enum(["open", "press", "choose", "scroll", "back", "keep", "end",
    "store", "sheet", "still", "look", "upload"]),
  why,
  address: address.optional(), file: z.string().min(1).max(300).optional(),
  n: z.number().int().min(1).max(100).optional(),
  value: z.string().min(1).max(100).optional(),
  to: z.enum(["down", "up"]).optional(),
  size: z.enum(["desktop", "phone"]).optional(),
  lang: z.enum(["en", "ar"]).optional(),
  name: slug.optional(), shows: shows.optional(),
  clientYes: clientYes.optional(), names,
});
export type MarketingOrderPicturesInput =
  z.infer<typeof MarketingOrderPicturesInput>;

/** One picture filed as the order's material. Key: the client's name
 * for it. */
export const MarketingWebMaterial = z.strictObject({
  client: MarketingClientId,
  name: slug,
  ref: z.string().min(1).max(300),
  from: z.enum(["walk", "store", "video", "upload"]),
  /** The address, the listing or the client's file it came from. */
  source: z.string().min(1).max(MARKETING_URL_CHARS),
  date: Timestamp,
  /** `client: <the client's own words>`. */
  permission: z.string().min(8).max(700),
  shows,
  width: z.number().int().min(1), height: z.number().int().min(1),
  covered: z.array(z.string().max(60)).max(12),
});
export type MarketingWebMaterial = z.infer<typeof MarketingWebMaterial>;

/** One move of a walk: what was done, why, and what was seen. */
export const MarketingWalkStep = z.strictObject({
  client: MarketingClientId,
  task: z.string().min(1).max(120),
  id: z.string().min(1).max(60),
  at: Timestamp,
  move: z.string().min(1).max(20),
  what: z.string().max(200),
  why,
  status: z.enum(["ok", "refused", "stopped"]),
  note: z.string().max(300).nullable(),
  url: z.string().max(MARKETING_URL_CHARS),
  ref: z.string().max(300).nullable(),
});
export type MarketingWalkStep = z.infer<typeof MarketingWalkStep>;
