// What each platform asks of an AI-made post, as data. A platform whose
// label can be set through its publishing interface is "field"; one
// that has no such field is "hand": the label is set in the app and the
// slot says so. Every row names its page; the date read is when the
// row was last checked, and "confirm" marks a row not yet read live:
// confirm with the platform before relying on it.
import type { MarketingPlatform } from "@payroll/contract";

export type LabelRule = {
  /** Whether the platform asks for a label on AI-made posts. */
  asks: boolean | "confirm";
  how: "field" | "hand" | "none";
  field?: string;
  page: string;
  readOn: string;
};

/** The label rule of each platform. */
export const MARKETING_LABEL_RULES:
  Record<MarketingPlatform, LabelRule> = {
  instagram: { asks: true, how: "hand", page: "Meta AI info label",
    readOn: "confirm" },
  facebook: { asks: true, how: "hand", page: "Meta AI info label",
    readOn: "confirm" },
  threads: { asks: true, how: "hand", page: "Meta AI info label",
    readOn: "confirm" },
  tiktok: { asks: true, how: "field", field: "post_info.is_aigc",
    page: "TikTok Content Posting API", readOn: "confirm" },
  youtube: { asks: true, how: "field",
    field: "status.containsSyntheticMedia",
    page: "YouTube Data API videos.insert", readOn: "confirm" },
  snapchat: { asks: "confirm", how: "hand", page: "Snap policy",
    readOn: "confirm" },
  "google-business-profile": { asks: "confirm", how: "hand",
    page: "Google Business Profile policy", readOn: "confirm" },
  linkedin: { asks: "confirm", how: "none", page: "LinkedIn policy",
    readOn: "confirm" },
  x: { asks: "confirm", how: "none", page: "X rules",
    readOn: "confirm" },
  pinterest: { asks: "confirm", how: "none", page: "Pinterest policy",
    readOn: "confirm" },
  "whatsapp-channel": { asks: "confirm", how: "none",
    page: "WhatsApp Channels policy", readOn: "confirm" },
};

/** Whether an AI-made post on this platform must carry the label. A
 * platform not yet read live is treated as asking: the safe side. */
export const marketingLabelRequired = (p: MarketingPlatform): boolean =>
  MARKETING_LABEL_RULES[p].asks !== false;
