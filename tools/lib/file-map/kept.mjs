// What is never listed as unused: the owner's words, the spend records,
// knowledge pages and what org/kept-by-owner.json names (5dm, 5do).
const ALWAYS = new RegExp(['^spend/', '^LEDGER\\.md$', '^docs/history/',
  '^docs/ledger/', '^docs/owner', '^skills/', '(^|/)migrations?/',
  '\\.sql$', '^docs/briefs/site-v3-client/screens/'
    + '(insurance-brokers|projects)/', '^org/sector-bar\\.json$',
  '^skills/taste/library/sector-bars', '^lab/sector-bar-',
  '^docs/handover/2026-12-23-study\\.md$'].join('|'));
const LICENCE = /(^|\/)(LICEN[CS]E|NOTICE|COPYING|THIRD-PARTY|OFL)[^/]*$/i;

/** A licence stays while something beside or below it is used. */
const licenceFor = (p, used) => {
  if (!LICENCE.test(p)) return false;
  const dir = p.slice(0, p.lastIndexOf('/') + 1);
  return dir !== '' && used.some((u) => u.startsWith(dir));
};

export function keptOf(repo, unused, used = []) {
  const file = 'org/kept-by-owner.json';
  const list = repo.files.has(file) ? JSON.parse(repo.read(file)) : {};
  const named = new Set();
  for (const group of [list.screens, list.study]) {
    for (const [dir, names] of Object.entries(group ?? {})) {
      names.forEach((n) => named.add(`${dir}/${n}`));
    }
  }
  const folders = Object.keys(list.folders ?? {});
  return new Set(unused.filter((p) => ALWAYS.test(p) || named.has(p)
    || licenceFor(p, used) || folders.some((d) => p.startsWith(`${d}/`))));
}
