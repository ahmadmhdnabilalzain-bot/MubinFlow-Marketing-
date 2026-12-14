// Bidi class of the characters this pack discusses. The table was
// checked against Python unicodedata.bidirectional on 2026-12-13.
// Usage: node bidi-class.mjs "<string>"
const T = new Map([
  [0x061f, 'AL'], [0x061b, 'AL'], [0x061c, 'AL'], [0x060c, 'CS'],
  [0x066a, 'ET'], [0x066b, 'AN'], [0x066c, 'AN'], [0x0640, 'AL'],
  [0x200e, 'L'], [0x200f, 'R'], [0x200c, 'BN'], [0x200d, 'BN'],
  [0x2066, 'LRI'], [0x2067, 'RLI'], [0x2068, 'FSI'], [0x2069, 'PDI'],
  [0x0020, 'WS'], [0x0025, 'ET'], [0x0023, 'ET'], [0x002b, 'ES'],
  [0x002d, 'ES'], [0x003a, 'CS'], [0x002e, 'CS'], [0x002f, 'CS'],
  [0x0028, 'ON'], [0x0029, 'ON'], [0x0040, 'ON'], [0x003f, 'ON'],
]);

export function classOf(ch) {
  const cp = ch.codePointAt(0);
  if (T.has(cp)) return T.get(cp);
  if (cp >= 0x0660 && cp <= 0x0669) return 'AN';
  if ((cp >= 0x30 && cp <= 0x39) || (cp >= 0x06f0 && cp <= 0x06f9)) {
    return 'EN';
  }
  if ((cp >= 0x41 && cp <= 0x5a) || (cp >= 0x61 && cp <= 0x7a)) return 'L';
  if (cp >= 0x0600 && cp <= 0x06ff) return 'AL';
  return 'unknown';
}

export function classes(s) {
  return [...s].map((ch) => ({
    ch, cp: 'U+' + ch.codePointAt(0).toString(16).toUpperCase()
      .padStart(4, '0'), cls: classOf(ch),
  }));
}

if (process.argv[1] && process.argv[1].endsWith('bidi-class.mjs')) {
  for (const c of classes(process.argv[2] ?? '')) {
    console.log(`${c.cp}\t${c.cls}\t${JSON.stringify(c.ch)}`);
  }
}
