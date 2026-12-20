// A small robots.txt reader for the SEO and GEO gates (LEDGER 4tc,
// items 1 and 8): which group applies to a named bot, and whether a
// path is allowed under the longest matching rule (Allow wins a tie).

/** The five bots the owner named (item 1), with a live user agent. */
export const BOTS = [
  { token: 'OAI-SearchBot',
    ua: 'Mozilla/5.0 (compatible; OAI-SearchBot/1.0)' },
  { token: 'PerplexityBot',
    ua: 'Mozilla/5.0 (compatible; PerplexityBot/1.0)' },
  { token: 'Claude-SearchBot',
    ua: 'Mozilla/5.0 (compatible; Claude-SearchBot/1.0)' },
  { token: 'Googlebot',
    ua: 'Mozilla/5.0 (compatible; Googlebot/2.1)' },
  { token: 'Bingbot',
    ua: 'Mozilla/5.0 (compatible; Bingbot/1.0)' },
];

export function parseRobots(text) {
  const groups = [];
  let cur = null;
  let lastWasAgent = false;
  for (const raw of (text ?? '').split('\n')) {
    const line = raw.replace(/#.*/, '').trim();
    const m = /^([a-z-]+)\s*:\s*(.*)$/i.exec(line);
    if (!m) continue;
    const key = m[1].toLowerCase();
    if (key === 'user-agent') {
      if (!lastWasAgent) { cur = { agents: [], rules: [] }; groups.push(cur); }
      cur.agents.push(m[2].trim().toLowerCase());
      lastWasAgent = true;
    } else if (cur && (key === 'allow' || key === 'disallow')) {
      cur.rules.push({ allow: key === 'allow', path: m[2].trim() });
      lastWasAgent = false;
    } else lastWasAgent = false;
  }
  return groups;
}

const toRe = (p) => new RegExp(`^${p.replace(/[.+?^${}()|[\]\\]/g, '\\$&')
  .replace(/\*/g, '.*')}`.replace(/\\\$$/, '$').replace(/\$$/, '$'));

/** The rules that govern `token`: its own group, else `*`. */
export function groupFor(groups, token) {
  const t = token.toLowerCase();
  const own = groups.filter((g) => g.agents.some((a) => a !== '*'
    && t.includes(a)));
  const pick = own.length ? own : groups.filter((g) => g.agents
    .includes('*'));
  return pick.flatMap((g) => g.rules);
}

/** True when `path` may be fetched by `token` (no robots: allowed). */
export function allowed(groups, token, path) {
  const hits = groupFor(groups, token).filter((r) => r.path !== ''
    && toRe(r.path).test(path));
  if (hits.length === 0) return true;
  const best = Math.max(...hits.map((r) => r.path.length));
  const top = hits.filter((r) => r.path.length === best);
  return top.some((r) => r.allow);
}
