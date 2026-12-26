// Whether this command filed a held row: a held command keeps what it was
// sold (paid-answers.mjs), since the clock runs it again.
let held = false;
export const noteHeld = () => { held = true; };
export const sawHeld = () => held;

/** The opening words of a talk's own asks. The paid door keeps no answer
 * to them: a talk asked again after silence must reach the seat. */
export const TALK_ASKS = [];
export const talkAsks = (...openings) => { TALK_ASKS.push(...openings); };
