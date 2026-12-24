// Did the model see the piece? An answer is refused when its input is
// about the size of the prompt alone, or when the length or format it
// states is not the piece's. Five saved answers of the reference study
// were written from 212 tokens: invented, not seen.

/** Used when the prompt's length is not known (saved records). */
const PROMPT_FLOOR = 250;
/** The least a picture adds; a film adds at least this much a second
 * (saved records: stills 213 or more, films 87 a second or more). */
const STILL_TOKENS = 200;
const FILM_TOKENS_PER_S = 60;
const LENGTH_SLACK = 0.2;

export class UnseenPiece extends Error {}

/** `mediaTokens` is the service's own count of the piece's tokens;
 * without it the prompt is taken at four characters a token (English:
 * every viewing prompt is) and the rest is the piece. */
function mediaReason({ tokensIn, mediaTokens, promptChars, piece }) {
  // Under about 3.4 s the prompt's estimate alone can pass the floor.
  if (mediaTokens == null && piece.kind === 'video'
      && (piece.durationS ?? 0) * FILM_TOKENS_PER_S < STILL_TOKENS) {
    return 'whether the model saw the piece is unknown: a film this short '
      + 'needs the service\'s own count of its tokens';
  }
  const prompt = promptChars ? Math.ceil(promptChars / 4) : PROMPT_FLOOR;
  const need = piece.kind === 'video' ? Math.max(STILL_TOKENS,
    FILM_TOKENS_PER_S * (piece.durationS ?? 0)) : STILL_TOKENS;
  if ((mediaTokens ?? tokensIn - prompt) >= need) return null;
  return `the piece never reached the model: ${tokensIn} tokens in, `
    + `where the prompt alone is about ${prompt}`;
}

function matchReason({ piece, said }) {
  const d = piece.durationS;
  if (piece.kind === 'still' && said.film) {
    return 'the piece is a still, the answer describes a film';
  }
  if (piece.kind !== 'video' || !d || !said.durationS) return null;
  if (Math.abs(said.durationS - d) <= Math.max(3, LENGTH_SLACK * d)) {
    return null;
  }
  return `the answer says ${said.durationS} s, the piece is ${d} s`;
}

/** Why an answer cannot be used, or []. `tokensIn` left out means the
 * caller has no count: only length and format are compared. */
export function unseenReasons(check) {
  const { tokensIn, piece, said = {} } = check;
  return [tokensIn === undefined ? null : mediaReason(check),
    matchReason({ piece, said })].filter(Boolean);
}

/** Throws when a live answer was not of the piece. */
export function assertSeen(check) {
  const why = unseenReasons(check);
  if (why.length > 0) throw new UnseenPiece(why.join('; '));
}
