// Which seat wrote a piece's words, set by code on every answer of the
// copywriter and never by the answer itself. Words the maker or a person
// of ours wrote are marked so, and nothing is drawn or filmed from them.
export const WRITER = 'copywriter';

const signed = (w) => (w && typeof w === 'object'
  ? { ...w, seat: WRITER } : w);

/** The order's agents, each writer answer filed under the writer. */
export function signedWriter(agents) {
  const out = { ...agents };
  for (const name of ['write', 'repair', 'revise']) {
    if (!agents[name]) continue;
    out[name] = async (...a) => {
      const got = await agents[name](...a);
      return Array.isArray(got) ? got.map(signed) : signed(got);
    };
  }
  return out;
}

/** Throws unless the record says the copywriter wrote these words. */
export function assertWritten(id, w) {
  if (w?.seat === WRITER) return;
  throw new Error(`${id}: the words are not filed as the copywriter's, `
    + 'so nothing is drawn or filmed from them');
}
