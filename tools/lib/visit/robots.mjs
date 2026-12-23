// A site whose robots file bars automated visitors is left alone (the
// owner's study, 5aj): it is studied from its studio's film and case
// page. A lane once recorded such a site, so the tool asks, not the
// brief. A refused robots file (401, 403) is a refusal too.
// The name of an agent that visits for a person, as we do. The names of
// training crawlers (ClaudeBot, Claude-Web) are not ours: we look at a
// page once and train nothing.
const US = ['claude-user'];

/** The rules of the groups that name one of `names`. */
function rulesFor(text, names) {
  const rules = [];
  let mine = false;
  let naming = false;
  let found = false;
  for (const raw of text.split('\n')) {
    const m = /^\s*([a-z-]+)\s*:\s*(.*?)\s*$/i.exec(raw.split('#')[0]);
    if (!m) continue;
    const key = m[1].toLowerCase();
    if (key === 'user-agent') {
      mine = names.includes(m[2].toLowerCase()) || (naming && mine);
      found ||= mine;
      naming = true;
      continue;
    }
    if (key !== 'allow' && key !== 'disallow') continue;
    naming = false;
    if (mine && m[2]) rules.push({ allow: key === 'allow', path: m[2] });
  }
  return found ? rules : null;
}

function fits(rule, path) {
  const end = rule.endsWith('$');
  const words = (end ? rule.slice(0, -1) : rule).split('*')
    .map((s) => s.replace(/[.+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(`^${words.join('.*')}${end ? '$' : ''}`).test(path);
}

/** True when the file bars us from this path. A group that names us is
 * ours, else the one for everyone; the longest rule that fits decides,
 * and an even match allows. */
export function barred(text, path) {
  const rules = rulesFor(text, US) ?? rulesFor(text, ['*']) ?? [];
  const hits = rules.filter((r) => fits(r.path, path))
    .sort((a, b) => b.path.length - a.path.length
      || Number(b.allow) - Number(a.allow));
  return hits.length > 0 && !hits[0].allow;
}

/** Why the page may not be opened, or null. */
export async function robotsRefusal(address, get = fetch) {
  const url = new URL(address);
  let r;
  try {
    r = await get(new URL('/robots.txt', url),
      { signal: AbortSignal.timeout(15_000) });
  } catch { return null; } // no answer is not a refusal
  const why = r.status === 401 || r.status === 403
    ? `answers ${r.status} to automated visitors`
    : r.ok && barred(await r.text(), url.pathname + url.search)
      ? 'bars automated visitors in its robots file' : null;
  return why && `${url.hostname} ${why}: leave it alone and study its `
    + 'studio\'s film and case page';
}
