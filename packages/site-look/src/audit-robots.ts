// A robots.txt read the way the Robots Exclusion Protocol says, and the
// answer for each crawler we name, AI crawlers among them.
//
// Sources, read 2026-12-10: RFC 9309 (rfc-editor.org/rfc/rfc9309): a
// group is chosen by the crawler's product token, case-insensitively,
// else `*`; the longest matching pattern decides; `*` matches any run
// and `$` the end; 4xx means no file (all allowed), 5xx or a network
// error means all disallowed (2.3.1.3 and 2.3.1.4); at least 500 KiB
// are parsed (2.5). Equal-length Allow and Disallow: Allow, as Google
// documents. OpenAI's tokens (GPTBot, OAI-SearchBot, ChatGPT-User) are
// from platform.openai.com/docs/bots; Google's (Googlebot) from
// developers.google.com/crawling/docs/crawlers-fetchers. The other
// tokens are named in vendors' notes and press reports that were not
// read as primary pages; the table says which.

/** One rule of a group. */
export type Rule = { allow: boolean; pattern: string };
/** A group: the agents it names and its rules. */
export type Group = { agents: string[]; rules: Rule[];
  crawlDelay: number | null };
/** A parsed file. */
export type Robots = { groups: Group[]; sitemaps: string[] };

const LIMIT = 512 * 1024;

/** Parses robots.txt text; a line that does not parse is skipped. */
export function parseRobots(text: string): Robots {
  const groups: Group[] = [];
  const sitemaps: string[] = [];
  let cur: Group | null = null;
  let inAgents = false;
  for (const raw of text.slice(0, LIMIT).split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    const m = /^([A-Za-z-]+)\s*:\s*(.*)$/.exec(line);
    if (m === null) continue;
    const key = m[1]!.toLowerCase();
    const val = m[2]!.trim();
    if (key === "sitemap") { sitemaps.push(val); continue; }
    if (key === "user-agent") {
      if (!inAgents || cur === null) {
        cur = { agents: [], rules: [], crawlDelay: null };
        groups.push(cur);
      }
      cur.agents.push(val.toLowerCase());
      inAgents = true;
      continue;
    }
    inAgents = false;
    if (cur === null) continue;
    if (key === "allow" || key === "disallow") {
      cur.rules.push({ allow: key === "allow", pattern: val });
    } else if (key === "crawl-delay" && Number.isFinite(Number(val))) {
      cur.crawlDelay = Number(val);
    }
  }
  return { groups, sitemaps };
}

/** True if the pattern matches the start of the path (with query). */
export function matches(pattern: string, path: string): boolean {
  if (pattern === "") return false;
  const end = pattern.endsWith("$");
  const body = end ? pattern.slice(0, -1) : pattern;
  const re = body.split("*").map((p) =>
    p.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*");
  return new RegExp(`^${re}${end ? "$" : ""}`).test(path);
}

/** The rules that apply to a product token: its groups, else `*`. */
export function rulesFor(r: Robots, token: string): Rule[] {
  const t = token.toLowerCase();
  const own = r.groups.filter((g) => g.agents.includes(t));
  const use = own.length > 0 ? own
    : r.groups.filter((g) => g.agents.includes("*"));
  return use.flatMap((g) => g.rules);
}

/** Whether a token may fetch a path under the file's rules. */
export function allowed(r: Robots, token: string, path: string): boolean {
  let best: Rule | null = null;
  for (const rule of rulesFor(r, token)) {
    if (!matches(rule.pattern, path)) continue;
    const longer = best === null
      || rule.pattern.length > best.pattern.length
      || rule.pattern.length === best.pattern.length && rule.allow;
    if (longer) best = rule;
  }
  return best === null || best.allow;
}

/** What the fetch of robots.txt means, by RFC 9309. */
export function readStatus(status: number) {
  if (status >= 200 && status < 300) return "rules" as const;
  if (status >= 400 && status < 500) return "none-all-allowed" as const;
  return "unreachable-all-disallowed" as const;
}

/** What a reader says when it may not read for want of robots.txt. */
export const UNREACHABLE = "robots.txt could not be read, so nothing "
  + "is read";

/** The rules to obey for what asking for robots.txt brought back: the
 * one rule every reader of ours takes. Status 0 is no answer. */
export function robotsFor(status: number, text: string): Robots {
  const said = readStatus(status);
  if (said === "rules") return parseRobots(text);
  return parseRobots(said === "none-all-allowed" ? ""
    : "User-agent: *\nDisallow: /");
}

/** A crawler we name. */
export type Crawler = { token: string; owner: string;
  use: "search" | "training" | "user-request" | "ads" | "other";
  source: string };

const OAI = "platform.openai.com/docs/bots, read 2026-12-10";
const GOO = "developers.google.com crawlers overview, read 2026-12-10";
const NAMED = "named in vendor notes, primary page not read";

export const CRAWLERS: readonly Crawler[] = [
  { token: "Googlebot", owner: "Google", use: "search", source: GOO },
  { token: "Google-Extended", owner: "Google", use: "training",
    source: NAMED },
  { token: "Bingbot", owner: "Microsoft", use: "search", source: NAMED },
  { token: "GPTBot", owner: "OpenAI", use: "training", source: OAI },
  { token: "OAI-SearchBot", owner: "OpenAI", use: "search", source: OAI },
  { token: "ChatGPT-User", owner: "OpenAI", use: "user-request",
    source: OAI },
  { token: "ClaudeBot", owner: "Anthropic", use: "training",
    source: NAMED },
  { token: "Claude-SearchBot", owner: "Anthropic", use: "search",
    source: NAMED },
  { token: "Claude-User", owner: "Anthropic", use: "user-request",
    source: NAMED },
  { token: "PerplexityBot", owner: "Perplexity", use: "search",
    source: NAMED },
  { token: "Applebot-Extended", owner: "Apple", use: "training",
    source: NAMED },
  { token: "CCBot", owner: "Common Crawl", use: "training", source: NAMED },
  { token: "Meta-ExternalAgent", owner: "Meta", use: "training",
    source: NAMED },
  { token: "Bytespider", owner: "ByteDance", use: "training",
    source: NAMED },
  { token: "Amazonbot", owner: "Amazon", use: "other", source: NAMED },
];

/** One crawler's answer over a set of paths. */
export type CrawlerRow = Crawler & {
  state: "allowed" | "blocked" | "partly"; blockedPaths: string[] };

/** The answer for every crawler we name over the given paths. */
export function crawlerReport(r: Robots, paths: readonly string[],
  list: readonly Crawler[] = CRAWLERS): CrawlerRow[] {
  const sample = paths.length > 0 ? paths : ["/"];
  return list.map((c) => {
    const blockedPaths = sample.filter((p) => !allowed(r, c.token, p));
    const state = blockedPaths.length === 0 ? "allowed" as const
      : blockedPaths.length === sample.length ? "blocked" as const
        : "partly" as const;
    return { ...c, state, blockedPaths };
  });
}
