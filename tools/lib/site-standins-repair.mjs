// How the stand-in writer answers a returned page: as a writer told the
// page rules would, it shortens a long H1, carries the filed line once
// and takes out what no source states.
const BANNED = /\b(everything|results?|faster|boost\w*|increas\w*|grow\w*)\b/i;

export function shortened(page) {
  const words = String(page.heading ?? '').split(' ');
  if (words.length <= 7) return page;
  const heading = words.slice(0, 7).join(' ');
  return { ...page, heading, english: page.english.replace(
    `# ${page.heading}`, `# ${heading}`) };
}

/** The filed line sits under the first answer block of the page. */
const placed = (english, filed) => english.replace(/^(# [^\n]*\n\n[^\n]*)/,
  `$1\n\n${filed}`);

export function repaired(page, task) {
  const filed = /word for word: "([^"]+)"/.exec(task)?.[1] ?? '';
  if (!filed && !BANNED.test(page.english)) return page;
  const clean = page.english.replaceAll(filed || '\u0000', '')
    .replace(new RegExp(BANNED, 'gi'), 'work')
    .replace(/\bapprov\w+/gi, 'check').replace(/\bAI\b/g, 'smart')
    .replace(/\n{3,}/g, '\n\n');
  return { ...page, english: filed ? placed(clean, filed) : clean };
}
