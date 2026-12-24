# The attested-usage check

Verified: 2026-12-10

Read when Arabic is finished and no native reader or listener is
available. There is none (`LEDGER.md` 4cx, 4er): this check and the
reader panel (`docs/standards/automated-review.md`)
replace every route to one. It does not make a model native. It makes each risky
word earn its place by real, dated UAE use, and it lets the plainer
Modern Standard line win where nothing settles it.

## The seven steps

Before launch no new paid model run is made (`LEDGER.md` 4wa); the
Claude Opus reads in steps 1 and 2 run in the weekly upgrades after
launch. The language the client chose is always made (5bf): an Arabic
piece the gate has not passed is held and says so; it never silently
becomes English. Dialect only when the client asks (4rh, 4um); else
Modern Standard.

1. **Two blind reads.** The gulf-reader reads the text for the named
   buy. Claude Opus (the `arabic-second` seat of `org/runtime.json`)
   reads the same text twice, once as an Emirati reader and once as an
   Arab resident of another nationality. Gemini never touches Arabic
   (`LEDGER.md` 4mn). Write your own read down before you open Opus's,
   and let neither read see the other first.
2. **Back-translation.** Claude Opus turns the Arabic into plain English,
   literally, with the gender it hears. The English must match the
   brief line by line. A mismatch is a finding, whoever is right.
3. **Attestation.** Every dialect word, idiom, slogan, pun and call to
   action is found in real UAE use in two dated public sources:
   UAE government sites, UAE newspapers, UAE brands' own posts, or
   the captions in `docs/benchmarks/raw/*/data.json`. Record the link
   and the date. A phrase found nowhere is replaced by one that is.
4. **Disagreement.** When the two reads differ and attestation does
   not settle it, the plainer Modern Standard line wins. Dialect stays
   only where it is attested in the UAE.
5. **Voice.** For audio, ElevenLabs Scribe transcribes the generated
   audio; the transcript must match the script word for word, and every
   mispronounced name and number is flagged. No model rates the accent
   (Gemini never touches Arabic): write "accent not verified"; the voice
   speaks Modern Standard unless the client asked for a dialect. Any
   mismatch is regenerated or rewritten, not argued.
6. **Record.** One sheet per piece:
   [the sheet](../templates/review-attested-usage-sheet.md).
7. **Never claim a person.** No client is told, in any document or
   message, that a native speaker checked the work.

## What counts as a source

- Two sources of different owners; two posts by one brand are one
  source.
- Dated: a page or post with a visible date, no older than the
  current and previous year for slang and slogans. Formal greetings
  and place names may use older dated pages.
- Emirati: the speaker or publisher sits in the UAE. A source from
  another country attests nothing for an Emirati line.
- Same sense: the source uses the word as the line does, not in a
  quotation, a dictionary or a list about the word.
- A model's say-so is a read, never a source. Two agreeing reads with
  no attestation still leave the plainer line standing.

## Reading the result

- **Attested and both reads natural**: keep.
- **Attested, reads disagree on place**: keep only if the source is
  Emirati; otherwise use the plain line.
- **Not attested, both reads natural**: replace with an attested
  phrase, or the plain line. Natural to a model is not use.
- **Reads agree against the pack's own rule**: the rule is on trial;
  test the rule's claim by attestation and change it if it fails.
- **Source not found in the time given**: say so, and use the plain
  line. "Not found" is a result, not a pass.

## A small panel of people is a signal, not a source

When colleagues or friends of the client say a line sounds right,
treat the answers as one read. Count the yeses and give the range
for a small panel ([intervals](../../measurement/intervals.md), "A
proportion from a small panel"): 9 of 12 is 47 to 91 per cent, not
"75 per cent". Volunteers are not a draw from the audience, so the
range is a floor on the doubt. The panel never replaces the sources
above, never clears a religious, royal, legal or health line, and a
reason given by one "no" (a word that is not Emirati) outweighs the yeses.
Settle the line with attestation or take the plain line.

## Limits to state

- Opus and the gulf-reader are models; their reads can share a
  blind spot. Attestation is the only independent leg.
- A search can miss a real use. A miss means "not found", and the
  plain line is the safe answer.
- Spend: a first run is capped by its brief; check the cost line.

## Choosing how much attestation a line needs

Spend the check where a miss costs most. [judgment]

- A slogan, a name or a hashtag: all seven steps (the Opus reads after
  launch), two dated sources of different owners. A slogan is repeated
  for a year.
- A caption or reel line with one dialect word: steps 1 to 3 on that
  word only; the rest of the line is read once.
- A reply to a customer: the plain line wins by default; attest only
  the one word in doubt, and skip the rest.
- A religious, royal, legal or health line: no dialect at all; the
  check is not a licence to use one.
Near alternative, running all seven steps on every line: the cost of
the spend rises and the findings do not, because most lines hold no
risky word.

## Traps and a worked case

- Counting a repost as a second source: the owner is the same. Check
  the account behind it.
- A source dated this year that quotes an older meme: the date of
  the page is not the date of the use. Read the post, not the page.
- A tourism or lifestyle blog by a writer outside the UAE: a source
  of the right topic and the wrong speaker. It attests nothing.
- Searching only the Arabic spelling you were given: also search the
  spelling variants and the Latin-letter form that people type; a
  missed variant gives a false "not found".
- Worked, with invented sources to show the counting: a caption line
  uses `الحين` ("now"). Source one: a
  government service page in the UAE, dated this year, using it in
  a notice. Source two: a UAE retailer's post, dated last month, in
  a reply. Different owners, both Emirati, same sense: attested; keep.
  Where only the retailer's post is found, the line is not attested
  yet: take the plain word for "now" unless the sheet lists it.
