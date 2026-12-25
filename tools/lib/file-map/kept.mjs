// What is never listed as unused: the owner's words, the spend records,
// knowledge pages and what org/kept-by-owner.json names (5dm, 5do).
const ALWAYS = /^(spend\/|LEDGER\.md$|docs\/history\/|docs\/ledger\/|skills\/)/;

export function keptOf(repo, unused) {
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
    || folders.some((d) => p.startsWith(`${d}/`))));
}
