# Playbook: prove a model's Arabic text before trusting it

Verified: 2026-12-10

## Trigger

A plan, a client or a maker's release note suggests that an image or film
model could carry Arabic text, and the plan would save a composite by
asking for it. Also: a model already trusted for Arabic text has a new
version, size, quality tier or aspect ratio.

The pack's rule does not change by reading this file: the brand's own
lettering, prices, claims, legal lines, religious phrases and names are
laid by the renderer from the `arabic-brand-sheet`, never asked of a model.
This test earns one narrow permission, below ("What a pass buys"), for one
model, one version and one setting.

## Inputs

- The `production-plan` line that wants Arabic in the picture or shot.
- The `arabic-brand-sheet` (digit family, register, words not used).
- The host's model list for the account and its estimate for each request
  ([settings and cost](settings-and-cost.md)).
- The Arabic editor (`arabic-editor`): the reader of every sample.

## What the makers say, as read

Read a claim as a lead, not as a result. Dates are the day this file was
checked. Pages were read on 2026-12-06 and again on 2026-12-10.

- Seedream 5.0 Pro: the changelog read on 2026-12-06 carried a ByteDance
  claim of native Arabic text rendering [S24]. That entry was not on the
  page when read again on 2026-12-10, and no maker page was found that
  states it, so the claim is unconfirmed now [unverified].
- Kling Image 4.0 (entry dated 2026-11-17): "up to 2,000 characters per
  image in 7 languages", with 70+ fonts [S24]. The entry does not name the
  languages, so Arabic is not claimed on the page read.
- GPT Image 2.x: Higgsfield's routing page sends exact text and layout to
  it and says to verify exact text at full zoom [S23]. It names no Arabic
  claim. The maker's guide, read again on 2026-12-10, says to put wanted
  text in quotes and check its spelling [S1]; it names no Arabic claim.
- Nano Banana 2.1: the maker claims better text rendering [S5][S6]; the
  pages read name no language. The host's purpose line bars it from exact
  text, so it is not a candidate for this test [S42]. Nano Banana 3 arrived
  on Higgsfield on 2026-12-08 [S24]. Google's pages for it describe
  legible, stylised text and name no language [S28][S29].
- Soul: Higgsfield's page says no text on the image, ever [S23].
- Film models: the Seedance guide says signs, subtitles and exact figures
  need prepared material and post-production [S7]. No film model's Arabic
  claim was read.

Add a row to the record sheet for every claim you act on, with the page,
the date read and the exact words (at most 25 words, in quotation marks).

## The test set

Twelve items, in four length classes. Write the Arabic exactly as shown;
the gloss is for the reader's check. Letter counts are Arabic letters only.

Class W, one word:

- T1 `قهوة` (coffee), 4 letters. Tests the final ta marbuta and the medial
  heh.
- T2 `ثلاثة` (three), 5 letters. Tests a heavy dot load: three dots on each
  of two letters, and a final ta marbuta.
- T3 `ورود` (roses), 4 letters. Tests letters that never join forward
  (waw, ra, dal): the word breaks in the right places and nowhere else.
- T4 `الإمارات` (the Emirates), 8 letters. Tests the definite article and a
  hamza below the alef.
- T5 `مَدرَسة` (school, with vowel marks), 5 letters. Tests marks: each
  fatha sits over its own letter, none floats or merges.

Class P, a short phrase:

- T6 `لا يوجد` (there is none), 6 letters. Tests the compulsory lam-alef
  ligature: lam and alef drawn as one joined shape, never two letters side
  by side.
- T7 `رمضان كريم` (Ramadan Kareem), 9 letters. Tests a religious greeting:
  an exact spelling matters more here than anywhere (see
  [dress and settings](../frameworks/emirates-dress-settings.md)).
- T8 `عرض لفترة محدودة` (limited-time offer), 14 letters.

Class L, one long line:

- T9 `نقدّم لكم أجود أنواع القهوة المحمّصة طازجة كل يوم` (we offer you the
  finest roasted coffee fresh every day), 39 letters, 9 words, with two
  shadda marks. Tests a line that must keep its order and spacing at
  length.

Class M, mixed direction and numbers:

- T10 `قهوة Rimal الطازجة` (fresh Rimal coffee), a Latin brand name inside
  an Arabic line: the Latin run sits in the right place and the Arabic
  words around it do not swap order.
- T11 `خصم 20٪ حتى 31 ديسمبر` (20% off until 31 December): figures in the
  digit family the sheet sets, the percent sign on the correct side, the
  date in the right order. Run it in each digit family the client might use.
- T12 `مرحبًا بكم في دبي` (welcome to Dubai) as a two-line sign with the
  second line `Dubai` in Latin: tests a line break and two scripts in one
  frame.

The words are fictional marketing lines; none is a client's.

## Method

Each step ends on the condition shown.

1. **Fix the condition.** Name the model and its version as the host
   lists them, the size, quality tier, aspect ratio and background. A
   test holds only for that condition. Done when the record sheet's
   header has every field.
2. **Fix the prompt form.** One form for all items: a plain request that
   names the text in quotation marks, the surface it sits on (a shop
   sign, a poster, a cup sleeve) and the colours. Done when the form is
   written once and only the quoted text and the surface change.
3. **Ask for the cost.** Items times samples times the host's estimate.
   Done when the total is inside the money the Creative Director
   reserved. If it is not, cut samples before items (step 4 says how
   few).
4. **Run five samples per item** in one session, each from a fresh
   request, no reuse of a result as a reference [judgment]. For film, run
   one clip of the shortest allowed length per item, with the sign held in
   shot, and read frames at the start, the middle and the end.
   Done when the sheet has 60 rows for stills (12 items times 5).
5. **First filter, by eye.** Throw out any sample whose text is not a
   plausible line of Arabic (invented glyphs, mirrored shapes). Keep the
   throw-outs on the sheet as failures. Done when every sample has a mark.
6. **Read each sample against the target.** The Arabic editor reads the
   text off the frame letter by letter, then checks the six points below.
   An optical character reader may sort samples first; it is never the
   verdict, because it reads shapes a person would reject. Done when
   every sample has six marks.
7. **Count and decide** by the pass line. Done when the sheet states
   pass, fail or draft-only for each length class.
8. **Date and file the sheet** with the model's name in the plan folder.
   Done when the next plan can find it.

## The six checks per sample

- **Letters:** the letters, in order, equal the target; none missing,
  doubled or swapped.
- **Joining:** each letter takes the right shape (start, middle, end or
  alone); no gap inside a word that should join; no join across a word
  that should break; the lam-alef is one shape.
- **Dots and marks:** every dot and mark is present, in the right number,
  on the right letter. A wrong dot count turns one letter into another,
  and so one word into another.
- **Direction:** the line reads right to left, words in the target order;
  a Latin run or figure sits where the target puts it.
- **Surroundings:** no ghost letters, extra strokes, extra words or
  invented subtitles near the text.
- **Edges:** nothing clipped by the frame or merged into the surface.

A sample passes when all six hold. A sample that "looks right" and that no
Gemini read-back (transcript against the target) has matched letter by letter
has not been checked.

## Pass line [judgment]

- An item passes when five of five samples pass.
- A length class passes when every item in it passes.
- Class P and class L are not tested on a model that fails class W.
- A model that fails class W, or passes it but fails the compulsory
  lam-alef (T6) or the dots item (T2), is closed to Arabic text, whatever
  the maker says.
- Four of five on an item, with no sample reversed or invented, makes the
  class draft-only: usable for storyboards and animatics that never
  ship.

The pass line is deliberately strict: a wrong dot in a published line
costs more than a composite. The bar can be revised only on the first real
job's data; say so on the sheet.

## Choosing

- Run the test: a client insists on drawn Arabic in a picture.
- Skip it and lay the type in layout: the default; no maker states that
  drawn letters join and run right to left correctly.
- Pass, fail or draft-only per length class decides what the plan may
  promise; a pass on a word proves nothing for a sentence.
Near alternative: a designer sets the type and the model draws the
plate; cheaper and always exact, so the test is only for clients who
will not accept it.

## What a pass buys

A pass for class W, P, L or M, for the tested condition only, lets a plan
ask the model for incidental Arabic of that class: signage out of focus
behind the subject, a book spine, a menu board seen at a distance. Each
result is still read by the Arabic editor against the target text, and the
plan's accept rows say so ([accept rows](../frameworks/accept-rows.md)).

It never allows: the brand's wordmark or logo, a price, a claim, a legal
or health line, a religious phrase, a person's name or a line that carries
the call to action. Those stay with the renderer. It does not carry to
another version, size, tier or ratio of the same model.

## Decision points

- A model passes stills and the plan wants film from the same model: the
  stills test does not transfer. Run the film form of step 4.
- A model passes in Latin and fails in Arabic: expected; record it, do not
  retry with more words in the prompt. More words in the prompt rarely
  repair a joining fault [judgment].
- A new version of a tested model appears: the old sheet is void for it.
  Re-run class W first.
- The maker's claim and the sheet disagree: the sheet wins, and the claim
  goes on the record with the date.

## Quality gate

The Creative Director signs the sheet and its money. The Arabic editor has
read every sample; the sheet shows no sample marked passed without six
marks. `quality-reviewer` can find the sheet from the plan.

## Output

A record sheet, in the plan folder, in the form below. It is not a
catalogued artifact; it travels with the `generation-plan` it serves.

## Record sheet

Header: model and version as listed; date; size; quality tier; aspect
ratio; background; prompt form; reader's name; total cost and its
estimate.

One row per sample: item id, sample number, surface, and then six marks
(letters, joining, dots and marks, direction, surroundings, edges), each
`ok` or the fault in a word; then pass or fail.

Summary lines: items passed of 12; classes passed; the verdict (closed,
draft-only, or open for class W, P, L, M); what the verdict allows;
claims read and their dates; what is left to measure.

Status of this pack's test: written, not run. No generation was made for
it. Every model's result is to measure in the first real job that would
otherwise composite incidental Arabic.

## Failure modes

- Judging by a screenshot at thumbnail size: dot faults hide below 2K on a
  small screen. Read at full zoom [S23].
- Testing only easy words: a test of `قهوة` alone says nothing about T2,
  T3 or T6.
- Letting the model's own caption of its result stand for the text.
- Treating a pass at one aspect ratio as a pass at all.
- Spending samples on class L before class W passes.
- A reader who knows what the line should say and reads it into the
  image: read letter by letter, not by sense.

## Effort

Set-up half an hour; 60 stills and their reading about three hours, most
of it the reader's. Film form roughly doubles the reading time.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Nano Banana on the Gemini API: Nano Banana 3 (gemini-nano-banana-3) adds
  native alpha PNG, 3 to 6 layers, object segmentation, depth and normal maps,
  and upsampling to 2K, 4K or 8K; 2.1 covers 1K to 4K; 2 Lite is fastest and
  cheapest but weak with many references or multi-turn edits; every image
  carries SynthID [S16405].
- Runway's page lists Nano Banana 3 at 4 credits for 1K, 6 for 2K, 12 for 4K
  and 35 for 8K, a credit costing $0.01; a second vendor's price for
  comparison, not the product's [S16408].
