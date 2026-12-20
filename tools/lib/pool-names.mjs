// Craft scoping by what a file's own path names (LEDGER 4on, 4tw,
// 4tx): a craft file whose name speaks of one service's work (a video
// file, an SEO file, a paid-ads file) goes to the services whose work
// that is, not to every service that holds its pack. A file whose name
// names no service's work stays with every service of its pack:
// common knowledge. The words are those of each service's work.
const words = (...w) => new RegExp(`\\b(${w.join("|")})\\b`);

export const NAME_WORDS = {
  website: words("web", "websites?", "landing", "pages?", "sites?", "cro",
    "css", "html", "nav", "hero", "homepage", "webgl", "templates?"),
  "logo-and-identity": words("logos?", "business card", "cards?",
    "signatures?", "stamps?", "identity", "letterhead", "monogram",
    "wordmark"),
  "social-content": words("social", "instagram", "tiktok", "reels?",
    "captions?", "posts?", "stor(y|ies)", "linkedin", "hashtags?",
    "carousel", "community"),
  "seo-geo": words("seo", "geo", "schema", "search", "keywords?",
    "ai visibility", "serp", "backlinks?", "llm", "answer engine"),
  "social-campaigns": words("ads?", "paid", "ppc", "campaigns?",
    "bidding", "retargeting", "audiences?", "schedul\\w*"),
  "ugc-photo-video": words("ugc", "photos?", "photography", "video",
    "videos", "film", "footage", "shoot", "videography"),
};

/** The services whose work a source path names. */
export function namedServices(rel) {
  const t = ` ${rel.replace(/^(skills|docs)\//, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")} `;
  return Object.keys(NAME_WORDS).filter((s) => NAME_WORDS[s].test(t));
}
