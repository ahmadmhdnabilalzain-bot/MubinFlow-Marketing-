// The word lists of pictures and films (LEDGER 5br): each hit is a note
// for the agent that reads the draft, never a refusal by itself.
import { drinkFault } from "./scene-drink.mjs";
import { CUTS, SIGNS } from "./social-genfilm-rules.mjs";
import { CHAIN } from "./social-genfilm-director.mjs";
import { RESULT } from "./social-genfilm-craft.mjs";
import { IMMODEST, PEOPLE_WORDS } from "./social-people.mjs";

const ROWS = [
  [CUTS, "a cut: is it written with shot numbers?"],
  [SIGNS, "does it ask the picture for words? Words are laid on by code"],
  [CHAIN, "one action a shot: does this shot hold a chain of actions?"],
  [RESULT, "an effect never shows or promises a result (M13): does it?"],
  [IMMODEST, "is the dress modest for the audience?"],
  [PEOPLE_WORDS, "an invented adult only, never a real or official "
    + "person: what does this word show?"],
  [/app ?store|\bAED\b|\bdirhams?\b|%|compliant|certified/i,
    "a store, a price or a claim: may the film say it?"],
  [/\b(bunch of|car|vehicle) keys\b/i, "keys: a tired picture here?"],
];

export function shotNotes(text) {
  const out = ROWS.map(([re, why]) => [re.exec(text)?.[0], why])
    .filter(([word]) => word).map(([word, why]) => ({ word, why }));
  const drink = drinkFault(text);
  if (drink) {
    out.push({ word: drink, why: "a drink that reads as alcohol: does it, "
      + "and may this client show one?" });
  }
  return out;
}
