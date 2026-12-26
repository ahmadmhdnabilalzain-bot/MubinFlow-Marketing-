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
  // what a picture cannot hold: the words of the pages are in the pictures,
  // so a text that shows nowhere there is not said to have changed
  const words = [plain(document.title)];
  // where a link goes, however it is written
  const to = (u) => String(u).replace(location.origin, '');
  for (const f of all('select').filter(seen)) {
    words.push(['options', ...[...f.options].map((o) => plain(o.text))]
      .join('|'));
  }
  // every link, on show now or once something is opened
  words.push(...all('a[href],area[href]').map((a) => `to ${to(a.href)}`));
  words.push(...all('form[action]').filter(seen).map((f) =>
    `post ${to(f.action)}`));
  words.push(...all('[alt]').filter((i) => seen(i) && plain(i.alt))
    .map((i) => `alt ${plain(i.alt)}`));
  const players = all('video,audio,video source,audio source')
    .filter((v) => v.getAttribute('src')
      && seen(v.closest('video,audio') ?? v));
  words.push(...players.map((v) => `film ${to(v.src)}`));
  // every word the page holds, shown or not: the same ones, with the same
  // look and links, make a build the same to a visitor
  const said = [plain(document.title)];
  const every = document.createTreeWalker(document.body,
    NodeFilter.SHOW_TEXT);
  for (let n = every.nextNode(); n; n = every.nextNode()) {
    if (n.parentElement.closest('script,style,noscript,template')) continue;
    if (plain(n.data)) said.push(plain(n.data));
  }
  const unshown = [
    players.length && 'films (compared by their file, not watched)',
  ].filter(Boolean);
  return { words, said, unshown,
    films: players.map((v) => v.currentSrc || v.src) };
}
