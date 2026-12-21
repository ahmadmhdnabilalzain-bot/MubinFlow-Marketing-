// The stock looks and words a model reaches for unprompted (the plain
// chats' defaults, LEDGER 4yg): a card that carries one is dropped.
// The list stays here, out of the idea step's input (a ban named to the
// writer keeps the thing in view, so the sheet never prints it).
const STOCK = [
  [/\bskyline\b/i, 'a city skyline'],
  [/\b(?:gold(?:en)?|amber)\s+(?:glow|light\s+leak|haze)\b/i,
    'a gold glow'],
  [/\borbit(?:s|ing|al)?\b/i, 'orbits'],
  [/\bneon\b|glow(?:ing)? (?:purple|cyan|magenta)/i, 'a neon glow'],
  [/\bglobe\b|\bworld map\b/i, 'a globe'],
  [/\b(?:cursor|mouse)\s+(?:trail|follow|effect|glow)/i,
    'a cursor effect'],
  [/\bwatch (?:the )?(?:video|demo|film)\b/i, 'a video action with no '
    + 'video'],
  [/\band beyond\b/i, '"and beyond"'],
  [/\bintelligent\b|\bnext[- ]gen(?:eration)?\b|\brevolution/i,
    'a stock claim word'],
  [/\bglowing brain\b|\bcircuit ?board\b|\bneural network\b|\brobots?\b/i,
    'a stock picture of "smart"'],
];

/** The stock looks and words in a text, each named once. */
export const stockOf = (text) => [...new Set(STOCK.filter(([re]) =>
  re.test(String(text ?? ''))).map(([, what]) => what))];
