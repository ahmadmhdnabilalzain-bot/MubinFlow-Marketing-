// What talent can be asked to price, and the sample categories
// (LEDGER 4ga, 4gc). English only at launch (4wa). The ids are kept
// in the record; the words are shown on the sign-up page.
export type Choice = { id: string; label: string };

/** Every option a UGC creator prices (a review reel of up to one
 * minute, a story only, and so on). */
export const UGC_OPTIONS: readonly Choice[] = [
  { id: "review-reel-60", label: "Review reel, up to one minute" },
  { id: "short-reel-30", label: "Short reel, up to 30 seconds" },
  { id: "story-only", label: "Story only" },
  { id: "unboxing", label: "Unboxing video" },
  { id: "product-demo", label: "Product demonstration video" },
  { id: "photo-set", label: "Photo set (five photos)" },
];

/** The kinds of shoot a photographer or videographer prices. */
export const SHOOT_OPTIONS: readonly Choice[] = [
  { id: "product-photo", label: "Product photography (per half day)" },
  { id: "lifestyle-photo", label: "Lifestyle photography (per half day)" },
  { id: "food-photo", label: "Food photography (per half day)" },
  { id: "event-photo", label: "Event photography (per half day)" },
  { id: "product-video", label: "Product video (per half day)" },
  { id: "brand-film", label: "Brand film (per day)" },
  { id: "social-shoot", label: "Social media shoot (per half day)" },
];

export const SAMPLE_CATEGORIES: readonly Choice[] = [
  { id: "product", label: "Product" },
  { id: "food", label: "Food and drink" },
  { id: "fashion", label: "Fashion and beauty" },
  { id: "interiors", label: "Interiors and property" },
  { id: "events", label: "Events" },
  { id: "portrait", label: "People and portraits" },
  { id: "other", label: "Other" },
];

export const PLATFORMS: readonly string[] = ["Instagram", "TikTok",
  "YouTube", "Snapchat", "Facebook", "X", "LinkedIn"];
export const EMIRATES: readonly string[] = ["Abu Dhabi", "Dubai",
  "Sharjah", "Ajman", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah"];
export const ACCOUNT_ROWS = 3;
export const SAMPLE_ROWS = 6;
