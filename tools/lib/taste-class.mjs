// A judge's no is a matter of taste or a hard fault, and only a no of taste
// is the manager's to lift: one field and one wording for every picture
// judge.

/** What makes a no a matter of taste, as the judge is told. */
export const TASTE_IS = 'true only where your no is a matter of taste; '
  + 'false where it is about anyone\'s age, consent, a stock face, or a '
  + 'person or part of one in the picture.';

/** The ruling seat's line where the no is of taste. */
export const TASTE_RULING = ' The judge refuses for a matter of taste only:'
  + ' you may let the take stand.';

/** True where the judge's answer says `"taste": true`. Silence is no. */
export const tasteOf = (text) => /"taste"\s*:\s*true\b/.test(String(text));
