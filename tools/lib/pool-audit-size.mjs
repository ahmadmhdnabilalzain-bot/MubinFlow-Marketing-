// Check 8 of the full pool audit: what the door
// sends on a call of each service, at four characters to a token. It
// is counted from the map and the files, not by assembling a call, so
// the audit writes nothing (assembling refreshes the pool's copies).
// Parts: the rule files sent whole (a file the door sends for the
// service), the door's own rule modules not already among them, and
// the map notice (one line a segment). Each service has a ceiling in
// org/door-size.json; over it, check 8 fails and names the service.
import fs from "node:fs";
import path from "node:path";

const size = (root, rel) => {
  const f = path.join(root, rel);
  return fs.existsSync(f) ? fs.statSync(f).size : 0;
};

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
    const notice = Object.values(ctx.map.services[s].segments).reduce(
      (n, g) => n + `${g.holds} ${g.when}`.length + 40, 400);
    const chars = whole.reduce((n, e) => n + e.size, 0) + notice
      + mods.reduce((n, f) => n + size(ctx.root, f), 0);
    const tokens = Math.round(chars / 4);
    by[s] = tokens;
    parts.push(`${s} ${tokens} tokens`);
    if (ceil && !(ceil[s] > 0)) {
      over.push(`${s}: no ceiling in org/door-size.json`);
    } else if (ceil && tokens > ceil[s]) {
      over.push(`${s}: door is ${tokens} tokens, over its ceiling of `
        + `${ceil[s]} (raise it in org/door-size.json, lead reviews)`);
    }
    items.push(`${s}: about ${chars} characters, ${tokens} tokens; whole `
      + "files: " + whole.map((e) => `${e.source} (${e.size})`)
        .join(", "));
  }
  return { line: parts.join("; "), items, over, by };
}
