// The pages the copy limits were read from, on the day read. A page
// that could not be read from the platform is kept as third-party and
// the row says so; the stricter figure is held where pages differ.
import type { Source } from "./types";

const D = "2026-12-10";
const row = (title: string, url: string, by = "platform"): Source =>
  ({ title, url, readOn: D, by: by as Source["by"] });

export const COPY_SOURCES: Record<string, Source> = {
  "gads-text": row("About text ads",
    "https://support.google.com/google-ads/answer/1704389"),
  "meta-fb-feed": row("Traffic image ad specs on Facebook Feed",
    "https://www.facebook.com/business/ads-guide/update/image/"
    + "facebook-feed/link-clicks"),
  "meta-reels": row("Video ad specs, Instagram Reels",
    "https://www.facebook.com/business/ads-guide/update/video/"
    + "instagram-reels"),
  "tt-topview": row("TopView ad specifications",
    "https://ads.tiktok.com/resources/help/article/"
    + "tiktok-reservation-topview"),
  "tt-infeed": row("TikTok reservation in-feed ad specifications",
    "https://ads.tiktok.com/resources/help/article/"
    + "tiktok-reservation-in-feed-ads-reach-frequency"),
  "li-single": row("Single image ads advertising specifications",
    "https://www.linkedin.com/help/linkedin/answer/a426534"),
  "li-specs": row("Single Image Ads Specifications",
    "https://business.linkedin.com/advertise/ads/sponsored-content/"
    + "single-image-ads/specs"),
  "threads-posts": row("Threads posts: limitations",
    "https://developers.facebook.com/documentation/threads/posts"),
  "pin-specs": row("Review Pin specs",
    "https://help.pinterest.com/en/article/review-pin-specs"),
  "pin-ad-specs": row("Review ad specs, Pinterest Business help",
    "https://help.pinterest.com/en/business/article/"
    + "pinterest-product-specs"),
  "x-count": row("Counting Characters",
    "https://docs.x.com/fundamentals/counting-characters"),
  "yt-upload": row("Upload videos: title and description limits",
    "https://support.google.com/youtube/answer/57404"),
  "ig-hashtags": row("Instagram 5-hashtag limit in 2026",
    "https://creatorlanehq.com/blog/instagram-5-hashtag-limit-2026",
    "third-party"),
  "ig-caption": row("Instagram caption limits (characters, hashtags)",
    "https://easycoexistence.com/docs/instagram/"
    + "caption-and-hashtag-limits", "third-party"),
};
