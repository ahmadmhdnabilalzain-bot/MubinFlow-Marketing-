// The shape and frame a piece is previewed in: the platform it is for
// and the kind it is. Ratios are the shapes the platforms' own
// interfaces show; a platform not listed is shown square.

export type FrameShape = {
  /** Width over height. */
  ratio: number;
  /** The chrome drawn around the piece. */
  chrome: "feed" | "reel" | "story" | "post" | "video" | "plain";
};

const REEL: FrameShape = { ratio: 9 / 16, chrome: "reel" };
const STORY: FrameShape = { ratio: 9 / 16, chrome: "story" };
const FEED_4_5: FrameShape = { ratio: 4 / 5, chrome: "feed" };
const WIDE: FrameShape = { ratio: 16 / 9, chrome: "video" };
const POST: FrameShape = { ratio: 1.91, chrome: "post" };

const BY_KIND: Record<string, Record<string, FrameShape>> = {
  instagram: { "short-video": REEL, story: STORY, image: FEED_4_5,
    carousel: FEED_4_5 },
  facebook: { "short-video": REEL, story: STORY, image: FEED_4_5,
    carousel: FEED_4_5, "long-video": WIDE },
  tiktok: { "short-video": REEL, carousel: REEL, image: REEL },
  youtube: { "short-video": REEL, "long-video": WIDE },
  x: { image: POST, "short-video": WIDE, text: POST },
  linkedin: { image: POST, carousel: FEED_4_5, "long-video": WIDE,
    article: POST },
  snapchat: { "short-video": STORY, story: STORY },
};

/** The frame for a piece of a kind on a platform. */
export function frameFor(platform: string, kind: string): FrameShape {
  return BY_KIND[platform]?.[kind] ?? { ratio: 1, chrome: "plain" };
}
