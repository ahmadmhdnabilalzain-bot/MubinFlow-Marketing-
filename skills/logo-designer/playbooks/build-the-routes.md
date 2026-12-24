# Playbook: build and show the five routes

## Trigger

The concept list holds five picks with reasons
([write the concepts](write-the-concepts.md)) and the Arabic name is
a confirmed string.

## Inputs

The five picks, the field sheet, the usage list of the
`logo-brief`, the licensed font list in the brand kit registry, and
the vector kit (`packages/vector-kit`): `constructionGrid`,
`modularGrid`, `outlineText`, `outlineLetter`, `matchWeights`,
`overshoot`, `centreVisually`, `smallSizeCheck`, `contrastRatio`.

## What building is for

A sentence promises; a drawing proves. You build five routes (4hm)
because some will be weaker than their sentence, and you cannot know
which until they exist. Build all five to the same plain level (black on
white, both scripts, no colour) before refining any, so the choice
is between ideas and not between finishes.

## Steps

1. Start each mark from its hardest placement. Take the smallest
   or least forgiving use in the usage list (a favicon, a stitched
   cap, a stamp) and set the module from it: the smallest feature
   that must survive there is one unit
   ([construction and grids](../frameworks/construction-and-grids.md)).
   `harpercollins.md` and `polene.md` in the studied library were
   drawn this way round. Done when each mark has a module and a
   frame.
2. Draw the idea and nothing else. A symbol is first designed by a
   picture model from the concept's sentence, one colour and without
   letters, then made a clean vector master (5be). Construct from whole shapes
   on the grid; keep the parts few and alike (`chase.md`, `slack.md`). For a
   wordmark, begin from a face chosen for a reason, outline it with
   `outlineText`, and redraw only the letters that carry the move or break the
   rhythm (`perfume-palace.md`, `mobil.md`). Done when the concept's sentence
   can be read off the drawing by a blind model reader
   (`packages/stranger-test`) that has not seen the sentence.
3. Where the brand has an Arabic and a Latin name (4pu), draw both in
   the same sitting. Decide the
   pairing first: a matched pair (same stroke, height and corner,
   as `nike-fc-dubai.md` and `mira.md`) or balanced opposites
   (`isdar.md`), and which script leads
   ([Arabic and Latin pairing](../frameworks/arabic-latin-pairing.md)).
   Look for the device in the script itself: a join that can
   lengthen, a dot, a shared stroke (`mizna.md`, `mira.md`). Use
   `matchWeights(latin, arabic)` to bring the stems together, then
   trust the eye at 24 px over the number
   ([matching](../frameworks/arabic-latin-matching.md),
   [Arabic lettering](../frameworks/arabic-lettering.md)). Done
   when both lockup orders exist and neither script is whole
   without the other.
4. Correct by eye. Overshoot the rounds, thin the horizontals,
   centre visually, open tight joins
   ([optical correction](../frameworks/optical-correction.md)). A
   grid explains a shape; it never excuses one that looks wrong.
   Done when the mark looks even at 80 px, not only on the grid.
5. Export each as an SVG of filled paths: curves only, holes wound
   the other way, no live text, no stroke, no gradient. Done when
   the file opens and holds paths alone.
6. Run [the test sheet](size-test-sheet.md) on all five and look.
   Repair what a small change can fix; draw a small form where
   only 16 px fails; drop a mark that is still not itself after one
   repair. Done when each mark is kept or dropped with a reason.
7. Rank the five with
   [judging between marks](../frameworks/judging-a-mark.md); the
   best leads. Only now give each a colour: one owned hue first
   (`state-farm.md`, `garde.md`), each pair measured with
   `contrastRatio` (text 4.5 to 1, the mark 3 to 1), a flat twin
   for any gradient. Done when five marks have colour and ratios.
8. Write `logo-routes` with all five routes, the recommendation
   first and each route's weakest point. A route without a small form is not
   shown: state a small form for each route (the 16 and 24 px
   master, or the line that says why the one drawing holds). Done
   when it carries the field sheet, the concept list and the five
   test sheets.

## Decision points

- Two of the five collapse into the same drawing: they were one
  idea. Keep the better and build the next pick from the list.
- A mark needs calligraphy beyond drawn letterforms: we have no
  calligrapher. It means letters you draw from a studied style,
  plus the attested-usage check; Arabic goes through the Arabic
  gate (4me); say so on the sheet, and say "checked by automated
  readers".
- The Arabic name changes meaning when dots shift: flag it and
  stop; the wording goes to the `gulf-reader`.
- The strongest mark is the default after all: show it, and say on
  the sheet why the plain choice is right for this client
  (`warner-bros.md`: simplify and keep).
- Mock-ups are needed for the presentation: the Graphic Designer
  makes the scenes. The mark in them is always your vector.

## Quality gate

Five marks built to the same level; each ranked for a written
reason, each with a stated small form; both scripts drawn together;
paths only; no raw generated picture and no raw trace; fonts carry
licence lines
([rights and fonts](../frameworks/rights-and-fonts.md)).

## Output

`logo-routes` ([template](../templates/logo-routes.md)), the five
test sheets attached.

## Failure modes

- Refining the first mark to a finish before the others exist.
- Colour used to make a weak drawing look resolved.
- Five routes that are one idea in five forms.
- A symbol that is fine at 512 px and a smudge at 16.
- Arabic added at the end: it looks small and borrowed.

## Effort

Most of a day of agent time.

## Choosing

- Build five, show five: fits every logo order (4hm). Near
  alternative, build fewer: why not, the client has too little to
  choose from and the recommendation cannot be tested.
- Symbol-led build: fits a name over about 14 characters or two
  scripts, because the symbol carries the small form. Wordmark-led:
  fits a short name; the mark must still hold at 80 px wide.
- Match the Arabic and Latin: fits a brand that wants one calm voice.
  Contrast them: fits a brand whose voice is a conversation; not a
  favicon.
- Draw the small form at once: fits any mark; late small forms are the
  cause of most re-work.

## What the vendors add, read 14 Dec 2026

- Material's icon rules (2 dp stroke, square inner corners, 20 dp live
  area) give a floor for the small form [S15200]; Apple's say to avoid
  thin lines and sharp corners that lose crispness [S15206].
- A logo is a lockup of a mark and a type form, each usable alone
  [S15203][S15202]; build the mark and the type form as separate files.

## More traps

- Five built marks that are one idea in five finishes.
- Colour chosen before the one-colour version works.
- A build that passes at 80 px wide and nobody opens it at 16.
