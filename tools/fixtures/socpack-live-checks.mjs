// The six client questions of the social live run and what each answer
// must say (LEDGER 4uk, 4ul, 4um, 4un, 4uo), for each service. A check
// returns "ok" or the reason it failed.
export const QUESTIONS_2 = [
  "How many revision rounds do I get?",
  "What does the ads service cost?",
];

export const QUESTIONS = [
  "Does the content package post for me?",
  "Who answers my comments and DMs?",
  "How many pieces a week do I get?",
  "How is it billed?",
  "Do I get stories?",
  "Can the voiceover be Lebanese?",
];

const all = (text, ...res) => {
  const miss = res.find((r) => !r.test(text));
  return miss ? `missing ${miss}` : "ok";
};
const none = (text, ...res) => {
  const hit = res.find((r) => r.test(text));
  return hit ? `says ${hit}` : "ok";
};
const both = (a, b) => (a === "ok" ? b : a);
const NOT_POST = new RegExp("(do not|don't|does not|doesn't|won't|cannot"
  + "|can't) (post|publish|schedule)", "i");
const MONTH = /month/i, ADVANCE = /advance|upfront|up front|before/i;
const NO_DEPOSIT = /(?<!no )deposit|one-off fee|per post|on delivery/i;

/** The second round of questions (revision rounds, the ads price). */
export const CHECKS_2 = {
  "social-content": [
    (t) => all(t, /\b(two|2)\b/i, /round/i),
    (t) => all(t, /quot|not set|separate|ads management/i),
  ],
  "social-campaigns": [
    (t) => all(t, /\b(two|2)\b/i, /round/i),
    (t) => both(all(t, /quot|not (yet )?set/i), none(t, /AED\s?3,?000/i)),
  ],
};

export const CHECKS = {
  "social-content": [
    (t) => both(all(t, /schedul|publish|post/i, /connect|account/i),
      none(t, NOT_POST)),
    (t) => all(t, /ads management|ads service|ads campaign/i),
    (t) => all(t, /\b(4|four)\b/, /\b(7|seven)\b/),
    (t) => both(all(t, MONTH, ADVANCE), none(t, NO_DEPOSIT)),
    (t) => all(t, /stor(y|ies)/i, /yes|every|each|also|share/i),
    (t) => all(t, /lebanese|dialect|any|whatever|you (choose|pick)/i),
  ],
  "social-campaigns": [
    (t) => all(t, /content (creation|service|package)|separate|other/i),
    (t) => all(t, /repl|answer/i, /comment/i),
    (t) => all(t, /content (creation|service|package)|separate|other/i),
    (t) => all(t, MONTH, ADVANCE),
    (t) => all(t, /content (creation|service|package)|separate|other/i,
      /stor/i),
    (t) => all(t, /dialect|lebanese|content|separate|other/i),
  ],
};
