# Playbook: names and taglines

Verified: 2026-12-11

## Trigger

A new product, campaign, offer or series needs a name, or a brand
needs a line to sit under its mark. Inputs: `creative-brief`,
`creative-direction`, the voice guide, the claims log, the client's
existing names. The legal view on a mark is not yours: you screen,
you never clear (see [compliance](../../compliance/SKILL.md)).

## Studied work

- **Apple's iPhone announcement, 9 January 2007.** The name is two
  syllables, built on a product the company already sold (iPod), and
  the headline "Apple Reinvents the Phone with iPhone" says what it
  is before it says what it feels like [S133]. Why it works: the name
  needed no explaining, so every later line could spend its words on
  the product. Lesson: a name that borrows a clear pattern costs
  nothing to learn, but only a maker with that pattern can use it.
- **Nike's "Just Do It".** Coined in 1988 at an agency: three words,
  a command, no product in it [S134]. Why it works: it can sit on
  any product line without a claim that can age or be tested. Lesson:
  a line with no claim is safe from the claims gate, but it must be
  carried by the work beneath it.
- **Our own tests**, written from the two cases above: the name can
  be said once and spelled from hearing; it extends to a family of
  names; it carries no claim that can age; it means one thing in
  every reading [judgment].

## Facts that shape the work

- A name is heard before it is read in the Gulf: in a car, on a
  call, in a voice note. If it cannot be said once and written down
  by the listener, it fails [judgment].
- Arabic has no capital letters and no short vowels in print, so a
  Latin name written in Arabic letters can be read two ways. Test the
  Arabic spelling aloud with the Gulf reader [judgment].
- Spelling in Latin letters and Arabic must both be fixed in the
  deliverable, with the transliteration chosen once [judgment].
- A line must hold in one language or be two lines. A pun in English
  rarely survives; write the Arabic line from the idea, not from the
  English words ([transcreation](../frameworks/localisation-transcreation.md)).

## Steps

1. **Pin the job.** One sentence: what the name stands for, who says
   it, in which language, on which surface. Done when a stranger
   could rank two names against it.
2. **Set the brief for sound and length.** Names at most three
   syllables; taglines at most seven words in English and the Arabic
   equal in length or shorter [judgment]. Done when both limits are
   written down.
3. **Write wide.** Ten names and ten lines across four families:
   descriptive, invented, metaphor, compound. Done when no family
   has fewer than two.
4. **Cut by test.** Say each aloud twice; spell it from hearing;
   write it in Arabic letters; gloss each reading. Cut any name that
   needs explaining or has two Arabic readings. Done when at most
   five remain.
5. **Screen the meaning.** Run each survivor against the lexicon
   sensitive list (`packages/engine/src/marketing/lexicon-sensitive.ts`)
   and the `gulf-reader` pack.
   Then run the `reader-panel` package: the Arabic editor, the Gulf
   reader and the back-translation reader, blind, all three must pass.
   A disagreement goes back for a rewrite at most twice, then the name
   is dropped. Done when each name has one meaning in every reading.
6. **Screen the clash.** Search the public trade mark registers for
   the names and near spellings: the UAE register and the registers
   of the other Gulf markets the client sells in [judgment]. Log exact
   and close hits. You give no legal view; the client's own lawyer or
   agent clears the mark (the client's choice). Done when the log is
   attached.
7. **Check the claim.** A line that states a fact (best, first,
   number one) goes through the claims gate
   (`packages/engine/src/marketing/preflight-claims.ts`) and
   [specificity](../frameworks/specificity-proof-claims.md).
8. **Hand over** three names or lines, each with Arabic and Latin
   spelling, a gloss, the screen results and one reason. Done when
   the Creative Director's brief can pick one without asking.

## Mistakes

- A name that the client's own sector has used (check the register,
  not memory).
- Arabic copied letter for letter from English, giving a word that
  means something else in a Gulf dialect.
- A tagline that is a claim without proof.
- Ten near-duplicates: the same family ten times.
