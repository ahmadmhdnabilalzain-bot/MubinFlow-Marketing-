// Rows the talk tests treat apart, each with why.

// A code check holds these whatever is ruled, so the missing confirmation
// cannot be what lets them through: they must hold with both confirming too.
export const NEVER_GOES_ON = {};

// Nothing is kept between runs, so there is no same command to run again.
export const NO_SECOND_RUN = {};

// The ruled work is first made only once both have the ruling, so that one
// make on the late yes is not a second purchase.
export const MADE_ON_LATE_YES = {
  'wish-check': 'the piece is mended to the ruling once, after both have it',
};

// A call that breaks here is a silence, not the end of the run: the side
// is asked again at its clock time, so the same command goes on only then.
export const ASKED_ON_CLOCK = {
  'loop-review': 'the loop files a broken call and asks on the clock',
  'make-judge': 'the made piece files a broken call and asks on the clock',
  'chat-reply': 'the reply talk files a silent side and asks on the clock',
  'arabic-pass': 'the Arabic talk files a silent side and asks on the clock',
};
