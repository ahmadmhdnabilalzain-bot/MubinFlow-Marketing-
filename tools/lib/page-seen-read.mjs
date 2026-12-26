// Runs inside the page (page-seen.mjs): what it says, apart from how it
// is laid out. It takes nothing from outside itself.

/** { words, films, unshown } of the page as it stands. */
export function readPage() {
  const plain = (t) => String(t ?? '').replace(/\p{Cf}/gu, '')
    .normalize('NFC').replace(/\s+/g, ' ').trim();
  const all = (q) => [...document.querySelectorAll(q)];
  const words = [plain(document.title)];
  const walk = document.createTreeWalker(document.body,
    NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (n.parentElement.closest('script,style,noscript,template')) continue;
    if (plain(n.data)) words.push(plain(n.data));
  }
  for (const f of all('input,select,textarea,button')) {
    words.push(['field', f.tagName, f.type, f.name, plain(f.placeholder),
      plain(f.value), f.required, ...[...f.options ?? []]
        .map((o) => plain(o.text))].join('|'));
  }
  words.push(...all('a[href],area[href]').map((a) =>
    `to ${plain(a.getAttribute('href'))}`));
  words.push(...all('form[action]').map((f) =>
    `post ${f.getAttribute('action')}`));
  words.push(...all('[alt]').map((i) => `alt ${plain(i.alt)}`));
  const players = all('video,audio,video source,audio source')
    .filter((v) => v.getAttribute('src'));
  words.push(...players.map((v) => `film ${v.getAttribute('src')}`));
  // what only a pointer or a key brings up: its rules as the browser has them
  const acted = [];
  const rules = (list) => [...list].forEach((r) => {
    if (r.cssRules) rules(r.cssRules);
    if (/:(hover|focus|active)/.test(r.selectorText ?? '')) {
      acted.push(r.cssText);
    }
  });
  for (const s of document.styleSheets) {
    try { rules(s.cssRules); } catch { /* from elsewhere: not read */ }
  }
  words.push(...acted);
  const unshown = [
    players.length && 'films (compared by their file, not watched)',
    acted.length && 'hover and focus styles (compared by their rules)',
    all('details,[aria-expanded],[popover],dialog').length
      && 'menus and panels that open (compared by their words)',
  ].filter(Boolean);
  return { words, films: players.map((v) => v.currentSrc || v.src), unshown };
}
