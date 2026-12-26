// What a stand-in model says of the sector bar. A real seat answers every
// point its message lists; a scripted one must too, or a dry run is
// refused where a live one would pass. '' when the message lists none or
// asks for no block: a seat told nothing of one adds none.

/** `sent`: the message as text, or its raw JSON lines. */
export function standInBar(sent) {
  const text = String(sent).replaceAll('\\n', '\n');
  if (!text.includes('add a block (taken off')) return '';
  // the listed points alone: the guides number their own rules alike
  const listed = text.split('### The points, by number\n').slice(1)
    .map((part) => part.split('\n\n')[0]).join('\n');
  const ids = [...new Set([...listed.matchAll(/^- ([a-z0-9-]+-\d+):/gm)]
    .map((m) => m[1]))];
  if (ids.length === 0) return '';
  const how = text.includes('You judge:') ? 'yes - scripted stand-in'
    : 'scripted stand-in';
  return `\n<bar>\n${ids.map((i) => `${i}: ${how}`).join('\n')}\n</bar>`;
}
