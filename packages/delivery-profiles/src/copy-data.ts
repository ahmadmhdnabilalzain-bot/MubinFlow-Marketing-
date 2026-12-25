// Copy limits by platform and placement. Each figure names its page
// or says it is a third-party reading or the product's own choice.
import { np, pub, tp } from "./facts";
import type { CopyLimit } from "./copy-types";

const IG3 = tp("ig-caption", "Instagram's own help pages could not be "
  + "read (no result); a third-party restatement, read 2026-12-10");
const IGTAG = tp("ig-hashtags", "five hashtags a post from Instagram's "
  + "2025-12 change as restated by third parties; the Help Center page "
  + "could not be read, so confirm on the page before a client brief");
const MORE = np("the feed shows 'more' after about 125 characters on "
  + "Instagram; no page read states the figure, a common one is held");
const ORG_NP = np("no page read gives this placement's limit; the "
  + "figure is the commonly stated one, to confirm on the platform");

const L = (x: Omit<CopyLimit, "notes"> & { notes?: string[] }): CopyLimit =>
  x;

export const COPY_LIMITS: readonly CopyLimit[] = [
  L({ id: "instagram.caption", platform: "instagram",
    placement: "feed-or-reel", field: "caption", paid: false,
    counting: "codepoints", max: 2200, showMoreAt: 125, hashtagsMax: 5,
    mentionsMax: 20, cutsByWidth: true,
    notes: ["hashtags in the caption count toward the 2,200"],
    facts: { max: IG3, showMoreAt: MORE, hashtagsMax: IGTAG,
      mentionsMax: ORG_NP } }),
  L({ id: "instagram.bio", platform: "instagram", placement: "profile",
    field: "bio", paid: false, counting: "codepoints", max: 150,
    cutsByWidth: false, facts: { max: IG3 } }),
  L({ id: "instagram.comment", platform: "instagram",
    placement: "comment", field: "comment", paid: false,
    counting: "codepoints", max: 2200, hashtagsMax: 5,
    facts: { max: IG3, hashtagsMax: IGTAG } }),
  L({ id: "facebook.post", platform: "facebook", placement: "page-post",
    field: "post", paid: false, counting: "codepoints", max: 63206,
    facts: { max: ORG_NP } }),
  L({ id: "tiktok.caption", platform: "tiktok", placement: "video",
    field: "caption", paid: false, counting: "codepoints", max: 2200,
    hashtagsMax: 5, cutsByWidth: true,
    notes: ["newer apps allow more; the stricter 2,200 is held",
      "five hashtags at most is our house rule; TikTok states none"],
    facts: { max: ORG_NP, hashtagsMax: ORG_NP } }),
  L({ id: "x.post", platform: "x", placement: "post", field: "post",
    paid: false, counting: "x-weighted", max: 280,
    notes: ["emoji and wide characters weigh 2, a link 23; Arabic "
      + "letters weigh 1"],
    facts: { max: pub("x-count") } }),
  L({ id: "x.bio", platform: "x", placement: "profile", field: "bio",
    paid: false, counting: "codepoints", max: 160,
    facts: { max: ORG_NP } }),
  L({ id: "linkedin.post", platform: "linkedin", placement: "post",
    field: "post", paid: false, counting: "codepoints", max: 3000,
    showMoreAt: 210, cutsByWidth: true,
    facts: { max: ORG_NP, showMoreAt: ORG_NP } }),
  L({ id: "youtube.title", platform: "youtube", placement: "video",
    field: "title", paid: false, counting: "codepoints", max: 100,
    facts: { max: pub("yt-upload") } }),
  L({ id: "youtube.description", platform: "youtube",
    placement: "video", field: "description", paid: false,
    counting: "codepoints", max: 5000,
    facts: { max: pub("yt-upload") } }),
  L({ id: "meta-ads.primary-text", platform: "meta-ads",
    placement: "feed", field: "primary-text", paid: true,
    counting: "codepoints", recommendedMax: 150, showMoreAt: 125,
    cutsByWidth: true,
    notes: ["Meta advises 50 to 150; the feed cuts near 125"],
    facts: { recommendedMax: pub("meta-fb-feed"), showMoreAt: ORG_NP } }),
  L({ id: "meta-ads.reels-primary-text", platform: "meta-ads",
    placement: "instagram-reels", field: "primary-text", paid: true,
    counting: "codepoints", recommendedMax: 44, cutsByWidth: true,
    facts: { recommendedMax: pub("meta-reels") } }),
  L({ id: "meta-ads.headline", platform: "meta-ads", placement: "feed",
    field: "headline", paid: true, counting: "codepoints",
    recommendedMax: 27, cutsByWidth: true,
    facts: { recommendedMax: pub("meta-fb-feed") } }),
  L({ id: "meta-ads.description", platform: "meta-ads",
    placement: "feed", field: "description", paid: true,
    counting: "codepoints", recommendedMax: 27, cutsByWidth: true,
    facts: { recommendedMax: ORG_NP } }),
  L({ id: "tiktok-ads.caption", platform: "tiktok-ads",
    placement: "in-feed", field: "caption", paid: true,
    counting: "tiktok-ad", max: 100, recommendedMax: 100,
    cutsByWidth: true,
    notes: ["wide characters and emoji count 2; spaces at the ends "
      + "none; four lines show before 'See more'"],
    facts: { max: pub("tt-topview"), recommendedMax: pub("tt-infeed") } }),
  L({ id: "google-ads.rsa-headline", platform: "google-ads",
    placement: "responsive-search", field: "headline", paid: true,
    counting: "double-width", max: 30,
    facts: { max: pub("gads-text") } }),
  L({ id: "google-ads.rsa-description", platform: "google-ads",
    placement: "responsive-search", field: "description", paid: true,
    counting: "double-width", max: 90, facts: { max: pub("gads-text") } }),
  L({ id: "google-ads.path", platform: "google-ads",
    placement: "responsive-search", field: "path", paid: true,
    counting: "double-width", max: 15, facts: { max: pub("gads-text") } }),
  L({ id: "linkedin-ads.intro", platform: "linkedin-ads",
    placement: "single-image", field: "primary-text", paid: true,
    counting: "codepoints", max: 3000, recommendedMax: 150,
    cutsByWidth: true,
    facts: { max: pub("li-single"), recommendedMax: pub("li-single") } }),
  L({ id: "linkedin-ads.headline", platform: "linkedin-ads",
    placement: "single-image", field: "headline", paid: true,
    counting: "codepoints", max: 200, recommendedMax: 70,
    cutsByWidth: true,
    facts: { max: pub("li-single"), recommendedMax: pub("li-single") } }),
  L({ id: "linkedin-ads.description", platform: "linkedin-ads",
    placement: "single-image", field: "description", paid: true,
    counting: "codepoints", max: 300, recommendedMax: 100,
    cutsByWidth: true,
    facts: { max: pub("li-single"), recommendedMax: pub("li-single") } }),
  L({ id: "threads.post", platform: "threads", placement: "post",
    field: "post", paid: false, counting: "codepoints", max: 500,
    hashtagsMax: 1,
    notes: ["emoji count as their UTF-8 bytes, so a post with emoji "
      + "may reach 500 sooner than this count shows; one topic tag, "
      + "1 to 50 characters; at most 5 links"],
    facts: { max: pub("threads-posts"), hashtagsMax: pub("threads-posts") } }),
  L({ id: "pinterest.title", platform: "pinterest", placement: "pin",
    field: "title", paid: false, counting: "codepoints", max: 100,
    recommendedMax: 25,
    notes: ["only the first 20 to 25 characters may show, 30 in "
      + "Arabic: put the point first"],
    facts: { max: pub("pin-specs"), recommendedMax: pub("pin-ad-specs") } }),
  L({ id: "pinterest.description", platform: "pinterest",
    placement: "pin", field: "description", paid: false,
    counting: "codepoints", max: 800,
    facts: { max: pub("pin-specs") } }),
];
