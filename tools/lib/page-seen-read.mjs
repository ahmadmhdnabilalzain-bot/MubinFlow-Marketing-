// Runs inside the page (page-seen.mjs): what it says, apart from how it
// is laid out. It takes nothing from outside itself.

/** { words, films, unshown } of the page as it stands. */
export function readPage() {
  const plain = (t) => String(t ?? '').replace(/\p{Cf}/gu, '')
    .normalize('NFC').replace(/\s+/g, ' ').trim();
  const all = (q) => [...document.querySelectorAll(q)];
  // only what is on show: the rest is met by a picture of the state that
  // shows it (page-seen-states.mjs), or is not said to have changed
  const seen = (el) => el.checkVisibility({ visibilityProperty: true,
    opacityProperty: true });
  const words = [plain(document.title)];
  const walk = document.createTreeWalker(document.body,
    NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (n.parentElement.closest('script,style,noscript,template')) continue;
    if (plain(n.data) && seen(n.parentElement)) words.push(plain(n.data));
  }
  for (const f of all('input,select,textarea,button').filter(seen)) {
    words.push(['field', f.tagName, f.type, f.name, plain(f.placeholder),
      plain(f.value), f.required, ...[...f.options ?? []]
        .map((o) => plain(o.text))].join('|'));
  }
  words.push(...all('a[href],area[href]').filter(seen).map((a) =>
    `to ${plain(a.getAttribute('href'))}`));
  words.push(...all('form[action]').filter(seen).map((f) =>
    `post ${f.getAttribute('action')}`));
  words.push(...all('[alt]').filter(seen).map((i) => `alt ${plain(i.alt)}`));
  const players = all('video,audio,video source,audio source')
    .filter((v) => v.getAttribute('src')
      && seen(v.closest('video,audio') ?? v));
  words.push(...players.map((v) => `film ${v.getAttribute('src')}`));
  const unshown = [
    players.length && 'films (compared by their file, not watched)',
  ].filter(Boolean);
  return { words, films: players.map((v) => v.currentSrc || v.src), unshown };
}
