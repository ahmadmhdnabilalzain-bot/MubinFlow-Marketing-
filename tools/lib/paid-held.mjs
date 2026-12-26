// Whether this command filed a held row: a held command keeps what it was
// sold (paid-answers.mjs), since the clock runs it again.
let held = false;
export const noteHeld = () => { held = true; };
export const sawHeld = () => held;
