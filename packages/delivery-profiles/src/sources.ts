// The pages the profiles were read from. Every figure in a profile
// names one of these, or says the platform publishes nothing.
import type { Source } from "./types";

const D = "2026-12-06";
const IGH = "https://help.instagram.com/";
const FBH = "https://facebook.com/help/";
const FBD = "https://developers.facebook.com/documentation/";
const FBG = "https://www.facebook.com/business/ads-guide/update/";
const FBB = "https://www.facebook.com/business/help/";
const YT = "https://support.google.com/youtube/answer/";
const GA = "https://support.google.com/google-ads/answer/";
const LI = "https://www.linkedin.com/help/";
const TTD = "https://developers.tiktok.com/doc/";
const SN = "https://forbusiness.snapchat.com/en-US/";

const row = (title: string, url: string, by = "platform",
  day = D): Source =>
  ({ title, url, readOn: day, by: by as Source["by"] });

export const SOURCES: Record<string, Source> = {
  "ig-photo": row("Image resolution of photos on Instagram",
    IGH + "1631821640426723"),
  "ig-reel-help": row("Reel size and aspect ratios on Instagram",
    IGH + "1038071743007909"),
  "ig-creators": row("Best camera and export settings for Reels",
    "https://creators.instagram.com/blog/best-camera-settings-"
    + "instagram-reels"),
  "ig-api": row("IG User Media", FBD + "instagram-platform/"
    + "instagram-graph-api/reference/ig-user/media", "platform",
    "2026-12-23"),
  "fb-export": row("Settings for an edited video on Facebook",
    FBH + "1041366099316573"),
  "fb-photos": row("Photos and videos on Facebook",
    FBH + "121317464722113"),
  "fb-profile": row("Page profile picture and cover photo dimensions",
    "https://www.facebook.com/help/125379114252045"),
  "fb-reels-api": row("Reels Publishing API",
    FBD + "video-api/guides/reels-publishing"),
  "tt-api": row("Media Transfer Guide",
    TTD + "content-posting-api-media-transfer-guide"),
  "tt-hd": row("A guide to the newest editing tools on TikTok",
    "https://newsroom.tiktok.com/en-us/new-editing-tools"),
  "tt-ads": row("TikTok Auction In-Feed Ads",
    "https://ads.tiktok.com/help/article/video-ads-specifications"),
  "yt-encode": row("Recommended upload encoding settings",
    YT + "1722171"),
  "yt-res": row("Video resolution and aspect ratios", YT + "6375112"),
  "yt-upload": row("Upload YouTube videos", YT + "57407"),
  "yt-shorts": row("Upload YouTube Shorts", YT + "10059070"),
  "yt-thumb": row("Add custom thumbnails on YouTube", YT + "72431"),
  "yt-brand": row("Manage your channel branding", YT + "10456525"),
  "yt-long": row("Upload videos longer than 15 minutes", YT + "71673"),
  "yt-enhance": row("Video and audio quality enhancements",
    YT + "16619284"),
  "li-video": row("Share videos on LinkedIn",
    "https://linkedin.com/help/linkedin/answer/a7174587"),
  "li-page-img": row("Image specifications for Pages",
    LI + "linkedin/answer/a563309"),
  "li-doc": row("Upload and share documents on LinkedIn",
    LI + "linkedin/answer/a518909"),
  "li-ad-img": row("Single image ads specifications",
    LI + "lms/answer/a426534"),
  "li-ad-vid": row("Video ads specifications", LI + "lms/answer/a424737"),
  "li-ad-car": row("Carousel ads specifications",
    LI + "linkedin/answer/a427022"),
  "li-ad-doc": row("Document ads specifications",
    LI + "lms/answer/a493903"),
  "x-help": row("About videos on X",
    "https://help.x.com/en/using-x/x-videos", "platform", "2026-12-23"),
  "x-docs": row("Media upload best practices",
    "https://docs.x.com/x-api/media/quickstart/best-practices"),
  "snap-ads": row("Snapchat ad formats and specs",
    SN + "resources/advertising-guides/ad-specs"),
  "snap-web": row("How to post a Snap to My Story from the web",
    "https://help.snapchat.com/hc/en-us/articles/7012310003348"),
  "gbp-photos": row("Manage your Business Profile photos and videos",
    "https://support.google.com/business/answer/6103862"),
  "meta-ig-feed-img": row("Image ad specs, Instagram Feed",
    FBG + "image/instagram-feed"),
  "meta-fb-feed-img": row("Image ad specs, Facebook Feed",
    FBG + "image/facebook-feed"),
  "meta-ig-feed-vid": row("Video ad specs, Instagram Feed",
    FBG + "video/instagram-feed"),
  "meta-fb-feed-vid": row("Video ad specs, Facebook Feed",
    FBG + "video/facebook-feed"),
  "meta-reels": row("Video ad specs, Instagram Reels",
    FBG + "video/instagram-reels"),
  "meta-stories": row("Design requirements for Stories ads",
    FBB + "2222978001316177"),
  "meta-carousel": row("Design specifications for carousel ads",
    FBB + "1114358518575630"),
  "meta-safe": row("Text overlays and the safe zone for ads",
    FBB + "980593475366490"),
  "g-pmax": row("Performance Max specs and format requirements",
    GA + "17091269"),
  "g-dg": row("Demand Gen specs and format requirements",
    GA + "17091672"),
  "g-yt-ads": row("About YouTube video ad formats", GA + "2375464"),
  "threads-posts": row("Threads posts: media specifications",
    "https://developers.facebook.com/documentation/threads/posts",
    "platform", "2026-12-10"),
  "pin-specs": row("Review Pin specs",
    "https://help.pinterest.com/en/article/review-pin-specs",
    "platform", "2026-12-10"),
  "pin-ad-specs": row("Review ad specs, Pinterest Business help",
    "https://help.pinterest.com/en/business/article/"
    + "pinterest-product-specs", "platform", "2026-12-10"),
  "ebu-r128": row("EBU R 128 loudness recommendation (not a platform)",
    "https://tech.ebu.ch/docs/r/r128.pdf", "third-party"),
};
