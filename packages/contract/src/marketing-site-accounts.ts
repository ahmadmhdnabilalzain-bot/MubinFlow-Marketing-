// What a link in a page's header or footer is: a profile on a social
// platform, a maps listing, a messaging number or an app store page.
// Pure, so the host and the proof judge by the same rule. Nothing here
// opens an address.

/** What was found: the kind, the platform and the handle if any. */
export type MarketingLinked = {
  kind: "social" | "maps" | "messaging" | "app-store";
  platform: string; handle: string | null;
};

const SOCIAL: [string, string][] = [["instagram.com", "instagram"],
  ["facebook.com", "facebook"], ["fb.com", "facebook"],
  ["tiktok.com", "tiktok"], ["x.com", "x"], ["twitter.com", "x"],
  ["linkedin.com", "linkedin"], ["snapchat.com", "snapchat"],
  ["youtube.com", "youtube"], ["youtu.be", "youtube"],
  ["threads.net", "threads"], ["pinterest.com", "pinterest"]];

/** Path words that are not a profile. */
const NOT_PROFILE = new Set(["share", "sharer", "sharer.php", "intent",
  "login", "signup", "p", "reel", "reels", "watch", "hashtag", "explore",
  "dialog", "plugins", "tr", "embed", "search", "policies", "legal"]);

const bare = (h: string) => h.toLowerCase().replace(/^(www|m|mobile)\./,
  "");

function handleOf(platform: string, u: URL): string | null {
  const parts = u.pathname.split("/").filter((x) => x !== "");
  let first = parts[0] ?? "";
  if (platform === "linkedin") {
    first = ["company", "in", "school"].includes(first)
      ? parts[1] ?? "" : "";
  } else if (platform === "tiktok" || platform === "youtube") {
    first = first.startsWith("@") ? first
      : ["c", "channel", "user"].includes(first) ? parts[1] ?? "" : "";
  } else if (platform === "snapchat" && first === "add") {
    first = parts[1] ?? "";
  }
  const h = first.replace(/^@/, "").toLowerCase();
  if (h === "" || NOT_PROFILE.has(h)) return null;
  return /^[a-z0-9._-]{1,100}$/.test(h) ? h : null;
}

/** What an address is, or null if it is none of the four kinds (or a
 * share button, a login or a post, not an account). */
export function marketingLinkedOf(address: string): MarketingLinked | null {
  let u: URL;
  try { u = new URL(address); } catch { return null; }
  if (u.protocol !== "http:" && u.protocol !== "https:") return null;
  const host = bare(u.hostname);
  const hit = SOCIAL.find(([d]) => host === d || host.endsWith(`.${d}`));
  if (hit) {
    const handle = handleOf(hit[1], u);
    return handle === null ? null : { kind: "social", platform: hit[1],
      handle };
  }
  if (host === "wa.me" || host === "api.whatsapp.com"
    || host === "whatsapp.com" || host === "chat.whatsapp.com"
    || host === "t.me") {
    return { kind: "messaging", platform: host.includes("t.me")
      ? "telegram" : "whatsapp", handle: null };
  }
  if (host === "maps.app.goo.gl" || host === "g.page"
    || host === "goo.gl" && u.pathname.startsWith("/maps")
    || host.endsWith("google.com") && u.pathname.startsWith("/maps")
    || host === "maps.google.com") {
    return { kind: "maps", platform: "google-business-profile",
      handle: null };
  }
  if (host === "apps.apple.com" || host === "itunes.apple.com"
    || host === "play.google.com" && u.pathname.startsWith("/store")) {
    return { kind: "app-store", platform: host.includes("apple")
      ? "app-store" : "play-store", handle: null };
  }
  return null;
}

/** The same link, written one way: no fragment, no tracking query,
 * no trailing slash. */
export function marketingLinkedAddress(address: string): string {
  try {
    const u = new URL(address);
    u.hash = "";
    for (const k of [...u.searchParams.keys()]) {
      if (/^(utm_|fbclid|igsh|igshid|si$|ref)/i.test(k)) {
        u.searchParams.delete(k);
      }
    }
    return u.href.replace(/\/+$/, "");
  } catch { return address; }
}

const NUM = "([\\d][\\d.,]*\\s?[kKmM]?)";

/** A count as a shop writes it: "12.5K" is 12500. */
export function marketingCountOf(s: string): number | null {
  const m = /^([\d][\d.,]*)\s?([kKmM]?)$/.exec(s.trim());
  if (!m) return null;
  const n = Number(m[1]!.replace(/,/g, ""));
  if (!Number.isFinite(n)) return null;
  const k = m[2]!.toLowerCase();
  return Math.round(n * (k === "k" ? 1000 : k === "m" ? 1_000_000 : 1));
}

/** The counts a public page writes in its description, as "1,234
 * Followers, 56 Following, 78 Posts". Only those the text states. */
export function marketingCountsIn(text: string):
  { what: string; value: number }[] {
  const out: { what: string; value: number }[] = [];
  for (const w of ["followers", "following", "posts", "likes",
    "subscribers", "videos"]) {
    const m = new RegExp(`${NUM}\\s+${w}\\b`, "i").exec(text);
    const v = m ? marketingCountOf(m[1]!) : null;
    if (v !== null) out.push({ what: w, value: v });
  }
  return out;
}

/** The kind of a post by its address, as a platform writes it. */
export function marketingPostKindOf(address: string): string | null {
  let p = "";
  try { p = new URL(address).pathname; } catch { return null; }
  if (/\/reels?\//.test(p)) return "short-film";
  if (/\/(video|videos|shorts)\//.test(p)) return "video";
  if (/\/stories\//.test(p)) return "story";
  if (/\/(p|post|posts|status|photo)\//.test(p)) return "post";
  return null;
}

/** Words that say no account is known: refused in an assessment or a
 * brief while the client's own site links one. Data, as patterns. */
export const MARKETING_NO_ACCOUNT_WORDS: readonly string[] = [
  "\\bno (social( media)? |instagram |facebook |tiktok |linkedin )?"
    + "(accounts?|profiles?|pages?|presence)\\b[^.\\n]{0,40}"
    + "\\b(known|found|given|provided|linked|listed|identified)",
  "\\b(accounts?|profiles?) (is|are|was|were) (not|never) "
    + "(known|found|given|provided|linked|listed)",
  "\\bno (social|account|profile)s? (was|were|is|are) "
    + "(given|provided|known|found)",
  "\\b(did not|didn't|does not|doesn't) (give|provide|list|link) "
    + "(any|an?) (social|account|profile)",
];

/** The five leaders of a field, and the fewest businesses a trail
 * shows when fewer than five could be confirmed. */
export const MARKETING_FIVE_LEADERS = 5;
export const MARKETING_TRAIL_MIN = 12;

/** Whether a text says no account is known. */
export function marketingSaysNoAccount(text: string): boolean {
  return MARKETING_NO_ACCOUNT_WORDS.some((w) =>
    new RegExp(w, "i").test(text));
}
