/** A sentence that only a talk asks: its answer, read, ruling or confirm,
 * word for word from the code (a knowledge pack may use the same words
 * apart). Every other call is the step's own, made today too. */
export const TALK = new RegExp([
  'settled\\\\*":true\\|false', 'Rule on this talk',
  'Say whether you have this ruling',
  // the shelf's and the contact talk's own ask to have a ruling
  'The ruling is final: .*\\{\\\\"confirmed\\\\": true or false',
  'Confirm or not\\. You raised',
  'did not agree after three rounds', 'manager above you has ruled',
  'Your manager has ruled', 'matter went unsettled three times',
  'Two seats of a UAE marketing agency did', 'refused a change set three',
  'The checker refused the page three times', '"system":"Talk\\. You are',
  'You wrote, or asked for, these words', 'Start your answer with ACCEPT',
  'given the material below to work from', 'about to build from the material',
  'Your cards below were dropped', 'The writer agrees with your drop',
  'The writer objects to your drop',
  'The ruling is final: ',
  'A judge and a maker did not agree on a piece',
  '"step":"talk', '"step":"arabic-talk-(?!mend)', '"seat":"talk"',
  '"kind":"(answer|confirm|rule|have)"', '^\\["[a-z-]+",\\{"agent"',
  '^\\["managing-director","\\{\\\\"turns',
  '^\\["[a-z-]+","(answer|read|rule|have)"'].join('|'));
