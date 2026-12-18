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
- A client brand written in Latin letters stays in Latin letters in
  Arabic copy; it is never transliterated unless the client's own
  Arabic name is in Arabic script (LEDGER 4pu). Other names: the
  spelling is fixed once in the deliverable [judgment].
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

## Methods and UAE check, read 2026-12-14 [S14124]
The government portal (page dated 27 October 2026) says Federal Decree
Law 36 of 2021 on trademarks protects distinctive signs, including
names, words, letters, drawings, packaging, shapes and colours, and that
the economy ministry is the authority that registers trademarks, online
[S14124]. This is a description, not clearance: the client's adviser or
agent runs the search and the filing, and the agency promises no name is
free to use.

The law's own text was read 2026-12-14 [S20124] (an English translation
on the ministry's site). Article 3 bars from registration: a sign with no
distinctive character or only the customary name of the goods; a
misleading mark or one with a geographical name that confuses origin; a
third party's name, nickname or trade name without consent; a sign like
an earlier mark for the same or related goods; copies, translations or
sound translations of a well-known mark; and the words "Registered" or
"Copyright". Protection lasts ten years from filing, renewable, and a
mark unused for five years can be cancelled on request [S20124]. So the
name sheet flags each finalist against these heads: descriptive, place
name, a person's name, an Arabic or English rendering of a known brand.
The flag is a prompt for the adviser, not a finding.
1. **Name sheet.** For each finalist: Latin spelling, Arabic spelling
   chosen once, spoken test (said once, written by a listener), meaning
   in Arabic and in the client's other audience languages, and any
   negative or accidental reading found by two native readers.
2. **Call for a search, never a verdict.** The deliverable lists "needs
   trademark search and a business-name check by the client's adviser"
   for every finalist; the pack makes no claim of availability.
3. **Domain and handle check** is a factual lookup the client can
   confirm; record the date.
4. **Tagline pairs.** Write the English line and the Arabic line each
   from the idea; test each alone, and test them together on a bilingual
   asset.
5. **Test with the target.** Ten people from the audience say the name
   back and write it; count how many get it right the first time.

## Decision rules
1. No name is called "available" or "safe"; the adviser decides.
2. Descriptive names are weak signs; prefer a distinctive coinage or a
   real word in a new use `[judgment]`.
3. Arabic spelling is fixed once and used everywhere.
4. A tagline that needs the other language to make sense is rewritten.
5. A name with an unfortunate reading in either language is dropped.
6. Finalists are shown with the evidence from the spoken test.

## Traps
- A name that is a pun in English only.
- A transliteration that two readers pronounce differently.
- Treating a free domain as a free name.
- A tagline that promises an outcome the sector's rules bar.
- Falling for a name the client's team loves and the audience cannot say.

## Choosing
- Coined name: fits a new brand that needs distinctiveness and a clean
  search; a descriptive name fits a local service where discovery by
  search matters more than protection.
- Arabic-first name: fits a Gulf consumer brand; a Latin-first name fits
  an international audience and needs a stable Arabic spelling.
- Short tagline: fits a brand with a clear promise; no tagline fits a
  brand whose name already says it.
Choose by distinctiveness, speakability in both languages and what the
client's adviser can clear.

Sources: [S14124], [S20124].
