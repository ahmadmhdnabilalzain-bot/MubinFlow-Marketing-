// A delivery profile: what a platform placement takes, as data, with
// where each figure was read, and the settings to export with.
import { z } from "zod";

const num = z.number().finite();
const int = z.number().int().min(0);
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

/** Platforms with a profile: the ids the contract names. */
export const ProfilePlatform = z.enum([
  "instagram", "facebook", "tiktok", "x", "youtube", "linkedin",
  "snapchat", "google-business-profile", "meta-ads", "tiktok-ads",
  "google-ads", "linkedin-ads", "snapchat-ads", "x-ads", "threads",
  "pinterest", "pinterest-ads",
]);
export type ProfilePlatform = z.infer<typeof ProfilePlatform>;

/** Where a figure comes from. `published`: the platform's own page.
 * `not-published`: the platform says nothing; the value is the one
 * the product uses, with its basis. `third-party`: not the
 * platform's own page; never stated as the platform's. `product`:
 * the product's own choice. */
export const FactStatus = z.enum(
  ["published", "not-published", "third-party", "product"]);
export type FactStatus = z.infer<typeof FactStatus>;

export const Fact = z.strictObject({
  status: FactStatus,
  src: z.string().optional(),
  basis: z.string().optional(),
  on: day.optional(),
});
export type Fact = z.infer<typeof Fact>;

/** A page read: its address, its title, the day it was read. */
export const Source = z.strictObject({
  url: z.string().url(),
  title: z.string(),
  readOn: day,
  by: z.enum(["platform", "third-party"]),
});
export type Source = z.infer<typeof Source>;

const Px = z.strictObject({ w: int, h: int });
const Range = z.strictObject({
  min: num.optional(), max: num.optional(), deliver: num.optional(),
});
const Audio = z.strictObject({
  required: z.boolean().optional(),
  codec: z.array(z.string()).optional(),
  sampleRateHz: z.strictObject({
    max: int.optional(), deliver: int.optional(),
    oneOf: z.array(int).optional(),
  }).optional(),
  channels: z.array(int).optional(),
  bitRateKbps: Range.optional(),
});
const Loudness = z.strictObject({
  targetLufs: num, maxTruePeakDb: num, toleranceLu: num,
  /** Where the tolerance comes from; marked as judgement where no
   * page states it. */
  toleranceBasis: z.string().optional(),
  toleranceJudgement: z.boolean().optional(),
});
const Zone = z.strictObject({
  unit: z.enum(["fraction", "px"]),
  top: num, bottom: num, left: num, right: num,
});
/** What an interface offers to keep quality. */
const Keep = z.strictObject({
  what: z.string(), how: z.string(),
});
const Encode = z.strictObject({
  tool: z.literal("ffmpeg"),
  video: z.array(z.string()).optional(),
  audio: z.array(z.string()).optional(),
  image: z.array(z.string()).optional(),
  filters: z.array(z.string()).optional(),
  container: z.array(z.string()).optional(),
  notes: z.array(z.string()).optional(),
});

/** The keys of `facts` a profile may carry; each states where the
 * figures of one part come from. */
export const Kind = z.enum(["image", "video", "document"]);
export const Use = z.enum([
  "feed", "carousel", "short-film", "story", "long-film", "cover",
  "profile", "ad", "document",
]);

export const DeliveryProfile = z.strictObject({
  id: z.string().regex(/^[a-z0-9.-]+$/),
  platform: ProfilePlatform,
  placement: z.string().min(1),
  kind: Kind,
  use: Use,
  paid: z.boolean(),
  formats: z.array(z.string()).min(1),
  container: z.array(z.string()).optional(),
  pixels: z.strictObject({
    deliver: Px.optional(), min: Px.optional(), max: Px.optional(),
    divisibleBy: int.optional(),
  }).optional(),
  ratio: z.strictObject({
    min: num, max: num, tolerance: num.optional(), label: z.string(),
  }).optional(),
  frameRate: Range.optional(),
  videoCodec: z.array(z.string()).optional(),
  bitRateKbps: Range.optional(),
  video: z.strictObject({
    progressive: z.boolean().optional(),
    chroma420: z.boolean().optional(),
    bt709: z.boolean().optional(),
    noEditLists: z.boolean().optional(),
    fastStart: z.boolean().optional(),
    closedGop: z.boolean().optional(),
    gopSeconds: Range.optional(),
  }).optional(),
  image: z.strictObject({ srgb: z.boolean().optional() }).optional(),
  audio: Audio.optional(),
  loudness: Loudness.optional(),
  lengthSeconds: Range.optional(),
  fileBytes: Range.optional(),
  pages: Range.optional(),
  items: Range.optional(),
  safeZone: Zone.optional(),
  cover: z.string().optional(),
  keep: z.array(Keep),
  notes: z.array(z.string()).optional(),
  encode: Encode.optional(),
  facts: z.record(z.string(), Fact),
});
export type DeliveryProfile = z.infer<typeof DeliveryProfile>;
