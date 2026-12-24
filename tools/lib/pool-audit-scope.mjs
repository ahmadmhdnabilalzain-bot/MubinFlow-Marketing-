// Check 3 of the full pool audit: no service carries what belongs to
// another service (LEDGER 4tw, 4un, 4uo). Four kinds of item:
//  - a line of a source about replies, scheduling or website-only
//    matter, in a service it does not belong to;
//  - the map's own words for a service, against 4un and 4uo;
//  - ledger rules a service's rules segment carries that do not
//    govern it;
//  - craft files whose path names another service's work only;
// and a fifth: an allow-list entry (org/pool-scope-allow.json) whose
// text is gone. Allow-listed lines only mention the other service.
import fs from "node:fs";
import path from "node:path";
import { expectedCuts, mappedCuts } from "./pool-ledger-cuts.mjs";
import { allowEntries, isAllowed, staleItems } from "./pool-scope-allow.mjs";

const LEDGERS = new Set(["LEDGER.md", "docs/ledger/rules-in-force.md"]);
const REPLY = new RegExp("repl(y|ies|ying) to (the |your |a |client )?"
  + "(comments?|dms?|direct messages?)|comments? (and|or|&|/) ?dms?\\b"
  + "|\\bdms? (and|or|&|/) ?comments?|community manage|moderat\\w+ "
  + "(the )?comments", "i");
const SCHED = new RegExp("\\b(schedul\\w+|auto-?publish\\w*|auto-?post"
  + "\\w*|publish\\w* (to|through|via))\\b", "i");
const SOCIAL = new RegExp("\\b(posts?|social|reels?|stor(y|ies)|captions?|"
  + "instagram|tiktok|linkedin|facebook|queue|feed)\\b", "i");
const words = (...w) => new RegExp(`\\b(${w.join("|")})\\b`);
/** The words a craft file's path uses for one service's work. */
const CRAFT_WORDS = {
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
const WEB = new RegExp("\\b(webgl|hero (section|image|video)|"
  + "breakpoints?|core web vitals|lighthouse|sticky header|nav(igation)? "
  + "bar)\\b", "i");
const PRE = new RegExp("repl|dm|comment|schedul|publish|post|webgl|hero|"
  + "breakpoint|vitals|lighthouse|sticky|nav", "i");

/** Kinds a line belongs to: [kind, services that may carry it]. */
const KINDS = [
  ["replies to comments and DMs (4uo: the ads service only)",
    (l) => REPLY.test(l), ["social-campaigns"]],
  ["scheduling (4un: the content and scheduling service only)",
    (l) => SCHED.test(l) && SOCIAL.test(l), ["social-content"]],
  ["website-only matter in the logo service",
    (l) => WEB.test(l), null]];

/** Line numbers (1-based) a service's copy drops: the map's scoped
 * items, the same walk as stripScoped. */
function cutLines(text, cuts, svc) {
  const mine = cuts.filter((c) => !c.services.includes(svc));
  const gone = new Set();
  let skipping = false;
  text.split("\n").forEach((line, i) => {
    if (mine.some((c) => line.startsWith(c.item))) {
      skipping = true;
      gone.add(i + 1);
      return;
    }
    if (skipping && /^(- |\d+\. |#|\s*$)/.test(line)) skipping = false;
    if (skipping) gone.add(i + 1);
  });
  return gone;
}

function lineItems(ctx, allow) {
  const by = new Map();
  for (const e of ctx.entries) {
    if (LEDGERS.has(e.source) || !/\.(md|txt)$/.test(e.source)
      || e.segment === "studies") continue;
    const cur = by.get(e.source) ?? { cuts: e.cuts, svc: new Set() };
    e.services.forEach((s) => cur.svc.add(s));
    by.set(e.source, cur);
  }
  const out = [];
  for (const [src, { cuts, svc }] of by) {
    const text = fs.readFileSync(path.join(ctx.root, src), "utf8");
    if (!PRE.test(text)) continue;
    const gone = new Map([...svc].map((s) => [s, cuts.length
      ? cutLines(text, cuts, s) : new Set()]));
    text.split("\n").forEach((line, i) => {
      for (const [kind, test, allowed] of KINDS) {
        if (!test(line)) continue;
        const in_ = [...svc].filter((s) => !gone.get(s).has(i + 1)
          && (allowed ? !allowed.includes(s) : s === "logo-and-identity")
          && !isAllowed(allow, src, line, s));
        if (in_.length) out.push(`${src}:${i + 1} [${in_.join(",")}] `
          + `${kind}: ${line.trim().slice(0, 90)}`);
      }
    });
  }
  return out;
}

/** The map's words for a service against 4un and 4uo. */
function mapItems(ctx) {
  const out = [];
  for (const [s, v] of Object.entries(ctx.map.services)) {
    if (!ctx.services.includes(s)) continue;
    const hold = [v.holds, ...Object.values(v.segments ?? {}).map((g) =>
      `${g.holds} ${g.when}`)].join(" ");
    if (s !== "social-content" && /schedul/i.test(hold)) out.push(
      `org/knowledge-map.json: ${s} holds "${v.holds}": scheduling `
      + "belongs to social-content (4un); social-campaigns is paid ads "
      + "management with comment and DM replies (4uo)");
  }
  return out;
}

/** Ledger entries a service copy carries although the reviewed rules
 * cut them from it (a lead rule, a fact, or a scope row). */
function ledgerItems(ctx) {
  const out = [];
  for (const s of ctx.services) {
    const carries = ctx.entries.some((e) => LEDGERS.has(e.source)
      && e.services.includes(s));
    if (!carries) continue;
    const cut = mappedCuts(ctx.map, s);
    for (const id of expectedCuts(ctx.root, s)) {
      if (!cut.has(id)) out.push(`ledger ${s}: ${id} is cut by `
        + "org/pool-rule-scope.json or its class but the copy carries it");
    }
  }
  return out;
}

const own = (p) => p.replace(/^(skills|docs)\//, "");
const slug = (p) => own(p).toLowerCase().replace(/[^a-z0-9]+/g, "-");

/** A maker's guide belongs to a model, whichever service uses it (5aw):
 * its path's words name no service. */
export const isModelGuide = (source) =>
  source.startsWith("docs/benchmarks/makers/");

/** Craft files whose path names another service's work only. */
function craftItems(ctx) {
  const out = [];
  for (const e of ctx.entries.filter((x) => x.segment === "craft"
    && !isModelGuide(x.source))) {
    const t = ` ${slug(e.source)} `.replace(/-/g, " ");
    const named = Object.keys(CRAFT_WORDS).filter((s) =>
      CRAFT_WORDS[s].test(t));
    for (const s of e.services) {
      if (named.length && !named.includes(s)) out.push(`craft ${s}: `
        + `${e.source.split("/").slice(0, 2).join("/")} | ${e.source}: `
        + `path names ${named.join(", ")}`);
    }
  }
  return out;
}

export function scopeItems(ctx) {
  const allow = allowEntries(ctx.root);
  return [...lineItems(ctx, allow), ...mapItems(ctx),
    ...ledgerItems(ctx), ...craftItems(ctx), ...staleItems(ctx.root, allow)];
}
