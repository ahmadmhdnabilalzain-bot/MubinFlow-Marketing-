// How many questions a reply puts to the client, by its question marks,
// Latin or Arabic. The client's own words in quotes and the lines of a
// list to confirm are not asking.
const QUOTED = /"[^"]*"|“[^”]*”|«[^»]*»/g;
const LISTED = /^\s*([-*•]|\d+[.)])\s.*$/gm;

export const marketingAskMarks = (say: string): number => say
  .replace(QUOTED, " ").replace(LISTED, " ").match(/[?؟]/g)?.length ?? 0;
