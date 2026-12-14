# Read a sector line

Verified: 2026-12-13

## Trigger

A finished Arabic piece belongs to a trade with claims or second
meanings (property, finance, health, food, government, schools,
retail, tourism, cars, luxury goods, telecom, jobs) or leans on
heritage, family, children, dress, drink, chance, the Hijri calendar or
Friday. The author is the Arabic Language Editor or a maker, never you.
This playbook adds to [read a piece](../../playbooks/read-a-piece.md); it does
not
replace it.

## Inputs

- The piece, the English or brief, the signed sheet, the reader and
  the media buy.
- Whether the editor has run the sector review
  (the arabic-editor pack's "review sector copy" playbook); if
  not, say so in the report's limits.
- The image or footage, if there is one; a text-only read says so.

## Steps

1. **Name the trade and the cultural area.** One line at the top of
   the report. Done when both are written, or "none".
2. **Take the list.** Open the sector list that matches
   ([lists 1](sector-word-lists-1.md), [lists 2](sector-word-lists-2.md)) and
   mark each trade word in
   the line. Done when every trade word has a row or is called
   unlisted.
3. **Fill the grid** of [sector readings](../../frameworks/sector-readings.md)
   for the words the list flags.
   Done when each cell has yes, no or "cannot say".
4. **Run the culture pass** for what the line touches: [heritage and
   identity](heritage-and-identity.md), [values and
   imagery](values-and-imagery.md), [Islamic calendar
   tone](islamic-calendar-tone.md). Done when each file
   that applies is ticked with a result.
5. **Read the pair.** If the piece has an image or a time slot, read
   text and image together and the date against the calendar. Done
   when the pair, or "image not supplied", is in the report.
6. **Date the facts.** Every threshold, holiday date, rate or rule
   quoted in your finding carries the day read and its source tag.
   Done when each does.
7. **Return the verdict by the result rules** in the list file: claim
   yes returns `unsure` with the claim named and routed through the
   editor; a level 1 or 2 reading blocks; health lines are
   `refused-risky`. Done when the verdict is one of the three.
8. **Write the why-not.** Name the depth of read chosen (full, list
   only, spot) and the two not chosen, with the reason. Done when the
   field is filled.
9. **Quality gate** (below).

## Quality gate

The report does not go back until all are true:

- Every trade word in the line has a list row, a grid result or "cannot
  say".
- Every `unsure` names its claim or its cell; none is a shrug.
- No reading rests on memory: each uses a read source with its date,
  or is marked [judgment] and sent to the attested-usage check.
- No claim is passed; each is routed to the editor for the client's
  approver. Health lines are not passed.
- A text-image or time-slot pair is read as one, or the report says it
  was not.
- No other country's law, calendar, regulator or dialect is used.
- No compliance or regulator acceptance is claimed.
- The why-not field names the depth chosen.

## Output

The [read report](../../templates/review-read-report.md) with the trade
line, the grid results, the culture results, the dated facts and the
why-not. Example: [sector and culture reads](sector-and-culture-reads.md).

## Choosing

- **Full read** (grid, culture pass, pair): a regulated trade (property,
  finance, health, schools) or a line with a claim; does not fit a plain
  caption.
- **List only**: a short line with no claim; does not fit a blessing or a
  date beside a price.
- **Spot read**: a re-run of a line already read, only a word changed;
  does not fit a new image.
- **Rule:** the riskier of the trade and the culture cue sets the depth.
- **Trap:** reading the language and missing the claim; a list hit is a
  prompt to route, never a pass.
- **Near alternative and why not:** the editor's sector review alone; it
  is the maker's check, so it cannot be the reader's.

## Failure modes

- Reading language when the line is a claim.
- Passing a heritage or holiday line from a calendar app.
- Quoting a rule without its date.
- Returning `unsure` with no named cause.
