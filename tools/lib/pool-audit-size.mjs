// Check 8 of the full pool audit: what the door sends on a call of
// each service, in real tokens (tools/lib/token-count.mjs: the
// cl100k_base count, offline; it was four characters a token, which
// the live calls showed to be too low). It is counted from the map and
// the files, not by assembling a call, so the audit writes nothing
// (assembling refreshes the pool's copies). Parts: the rule files sent
// whole (counted as the service carries them: less the items cut from
// it, a digest as the service's own cards), the door's own rule
// modules not already among them, and the map notice. Each service has
// a ceiling in org/door-size.json, in the same tokens; over it, check
// 8 fails and names the service.
import fs from "node:fs";
import path from "node:path";
import { stripScoped, isJson } from "./pool-map.mjs";
import { DIGEST_FILE } from "./ledger-digest.mjs";
import { serviceDigest } from "./ledger-scope.mjs";
import { fileTokens, tokensOf } from "./token-count.mjs";

const size = (root, rel) => {
  const f = path.join(root, rel);
  return fs.existsSync(f) ? fs.statSync(f).size : 0;
};

/** The tokens of one source as one service carries it. */
export function carriedTokens(root, e, service) {
  const f = path.join(root, e.source);
  if (e.source === DIGEST_FILE) {
    const own = serviceDigest(root, service);
    if (own) return tokensOf(own);
  }
  if (!e.cuts?.length || isJson(e.source) || !fs.existsSync(f)) {
    return fileTokens(f);
  }
  return tokensOf(stripScoped(fs.readFileSync(f, "utf8"), e.source,
    [service], { scoped: e.cuts }));
}

function modulesOf(ctx, s, sent) {
  const f = path.join(ctx.root, "org/model-door.json");
  if (!fs.existsSync(f)) return [];
  const ids = new Set(ctx.map.services[s].rules ?? []);
  return (JSON.parse(fs.readFileSync(f, "utf8")).modules ?? [])
    .filter((m) => ids.has(m.id)).flatMap((m) => m.files ?? [])
    .filter((x) => !sent.has(x));
}

/** The ceilings of org/door-size.json: { service: tokens }, or null
 * when the file is missing or unreadable. */
function ceilingsOf(root) {
  try {
    return JSON.parse(fs.readFileSync(path.join(root,
      "org/door-size.json"), "utf8")).ceilings ?? null;
  } catch { return null; }
}

/** Per service the live prefix of a warm maker call against this
 * count: org/pool-cache-live.json (real seat calls). The prefix holds
 * the system text and the role's pack too, so the ratio is not the
 * door's own; it tells how far a count in cl100k tokens sits under
 * what the seat is billed. Information only: nothing gates on it. */
function liveRatios(root, by) {
  const f = path.join(root, "org/pool-cache-live.json");
  if (!fs.existsSync(f)) return {};
  const live = JSON.parse(fs.readFileSync(f, "utf8")).services ?? {};
  return Object.fromEntries(Object.entries(by).filter(([s]) =>
    live[s]?.maker?.tokensIn > 0).map(([s, t]) => [s,
    { prefix: live[s].maker.tokensIn,
      ratio: Math.round(100 * live[s].maker.tokensIn / t) / 100 }]));
}

/** { line, items, over, by }: per service the characters and tokens;
 * `over` names each service whose size passes its ceiling (or has
 * none), so check 8 fails like the others. */
export function doorSizes(ctx) {
  const parts = [], items = [], over = [], by = {};
  const ceil = ceilingsOf(ctx.root);
  if (!ceil) over.push("org/door-size.json is missing or unreadable: "
    + "it holds each service's ceiling in tokens");
  for (const s of ctx.services) {
    const whole = ctx.entries.filter((e) => e.inline
      && e.services.includes(s));
    const sent = new Set(whole.map((e) => e.source));
    const mods = modulesOf(ctx, s, sent);
    const segs = Object.values(ctx.map.services[s].segments);
    const notice = tokensOf(segs.map((g) => `${g.holds} ${g.when}`)
      .join("\n")) + Math.round((400 + 40 * segs.length) / 4);
    const chars = whole.reduce((n, e) => n + e.size, 0)
      + mods.reduce((n, f) => n + size(ctx.root, f), 0);
    const tokens = notice + whole.reduce((n, e) => n
      + carriedTokens(ctx.root, e, s), 0)
      + mods.reduce((n, f) => n + fileTokens(path.join(ctx.root, f)), 0);
    by[s] = tokens;
    parts.push(`${s} ${tokens} tokens`);
    if (ceil && !(ceil[s] > 0)) {
      over.push(`${s}: no ceiling in org/door-size.json`);
    } else if (ceil && tokens > ceil[s]) {
      over.push(`${s}: door is ${tokens} tokens, over its ceiling of `
        + `${ceil[s]} (raise it in org/door-size.json, lead reviews)`);
    }
    items.push(`${s}: about ${chars} bytes, ${tokens} tokens; whole `
      + "files: " + whole.map((e) => `${e.source} (${e.size})`)
        .join(", "));
  }
  const live = liveRatios(ctx.root, by);
  for (const [i, s] of ctx.services.entries()) {
    if (live[s]) items[i] += `; a live warm maker call read ${live[s]
      .prefix} tokens, ${live[s].ratio} x this door count (it holds `
      + "the system text and the role's pack too)";
  }
  return { line: parts.join("; "), items, over, by, live };
}
