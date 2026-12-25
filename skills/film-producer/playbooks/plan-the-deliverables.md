# Playbook: plan the deliverables

Verified: 2026-12-14

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

## Trigger

A campaign or a piece is to appear in more than one place, length,
language or shape, and the plan must say every file before a paid call
is made. Also when a client adds a placement to a signed plan.

## Inputs

`creative-brief` (the destinations and the leading piece);
`video-brief` when the piece is a video; `arabic-brand-sheet` when the
piece carries Arabic; the piece's estimate from the host. Craft:
[durations and versions](../frameworks/durations-and-versions.md).
Limits: `platform-specs`, delivery ceilings.

## Steps

1. List every destination as one row: id, platform and slot, language.
   Markets: UAE only; foreign rows are removed, not priced, with a
   one-line decline passed to the `account-manager` (`../uae.md`). The
   version count is UAE-only. Done when each row is a placement a person
   could name ("Instagram Reels, vertical short") and none says "social".
2. For each row read the ceiling in `platform-specs` (delivery ceilings
   rule) and write the size asked beside it, as a pointer, never a copied
   figure. Done when the smallest output that serves each row is named.
3. Give each row a duration from the table in durations and versions,
   then mark the longest. Done when one row is the master and every
   other duration is nested inside it.
4. Give each row a language, `en` or `ar`. A row in both is two rows.
   Done when no row says "bilingual".
5. Decide the shape of the master and test each other shape: is the
   action inside the crop? Done when each reframe is marked free or
   marked "second composition" with its extra shots counted.
6. Count the files, the edits and the new shots. Done when the plan
   states three whole numbers and the new shots are in the steps.
7. Write each row into the plan: Destinations table (placement carries
   slot, seconds and ratio, 160 characters at most), Right size (one
   item per destination), and Piece ratios when the piece is a picture.
   Done when every destination id has a right size.
8. Name the hook alternates, if any, and the shots they need. Done when
   the count is two or fewer.
9. Send the list to the `film-editor` (cuts and exports) and the
   `social-media-manager` (slots). Done when both have confirmed a
   slot for each row or a reason is open in Open items.

10. Add a critical path column to the task file: for each task, the
    chain it sits on (script, cut, QC, upload) and whether it is on the
    path. Done when the path is one named chain and each task on it
    shows its wait.
11. Decide the master's size and the protected area for the tall crop
    before any cut-down, in the plan, not as an open question. Done
    when the master's pixels and the protected area's box are numbers.
12. Write the price basis of each row (which rule: the owner's fixed price,
    shoot
    + 20%, pass-through) and a source tag on every figure ([S..] or
    [judgment]); no "to confirm". Done when no row says "to confirm"
    and no figure lacks a tag.
13. An in-store screen takes a level set on the screen, never a
    broadcast loudness figure: write the level and the check. Done when
    each in-store row names its screen level.

## Worked case: a foreign row (fictional)

Najd Dates lists a UAE release (16:9 master, 15 s and 6 s cuts, en and
ar) and a release in a neighbouring country. The plan shows the UAE rows
only: 6 files. The other row is one line, "declined, outside the UAE,
passed to the `account-manager`", with no count, date or price.

## Decision points

- A destination with no published limit: ask for the master's size and
  length by the nearest placement and mark `[judgment]`; test on the
  live placement once, in the release step of LEDGER 4a (the client
  releases; nothing goes to the owner).
- Five or more durations: refuse; offer 6, 15 and 30 and say why. A
  campaign that needs five lengths has five pieces.
- Two destinations whose action zones disagree (a product at the left
  edge for 16:9, centred for 9:16): plan two compositions, not a crop.
- A language the contract lacks: say the plan holds `en` and `ar` only;
  a new language is a new estimate and a new plan.
- The estimate does not cover the count of new shots: return to the
  `account-manager`; do not trim attempts to make it fit.

## Quality gate

Every destination has a duration, a language, a shape and a right size;
one row is the master; the file, edit and new-shot counts are written;
no row is larger than its ceiling; no row asks for an upscale; every
new shot is a declared step.

## Output

The Destinations, Right size and Piece sections of a `production-plan`
([template](../templates/production-plan.md)); no new artifact.

## Failure modes

- Cutting each platform from scratch: cost multiplies. One master, cut
  down.
- Copying a ceiling into the plan: it goes stale; point to it.
- "We will resize later" for a vertical film shot wide: the product is
  cropped out. Test the reframe now.
- A version added after the first paid call: the engine refuses a new
  step; plan every version before sign-off.
- Arabic as a caption file only when the brief asks for an Arabic read:
  a voice is a step, a caption is not.

## Effort

Thirty minutes for one piece in two languages and three lengths; two
hours for a campaign of six pieces.

## Traps

- A fifth duration added because a placement exists.
- A crop planned for two shapes whose action zones disagree.
- A language added by editing: a new language is a new plan.
- A deliverable missing from the file list at the first paid call.

## Choosing

- **Six, fifteen and thirty seconds** fits most campaigns; five lengths
  is five pieces.
- **Two compositions** fit two shapes with different action zones; **one
  composition with a safe crop** fits shapes that share one.
- **`[judgment]` limits with one live test** fit a destination with no
  published limit; the client releases the test.
- **`en` and `ar` only** fits the contract; a third language is a new
  estimate.
- **Return to the `account-manager`** fits an estimate that cannot carry
  the new shots; trimming attempts is rejected.
