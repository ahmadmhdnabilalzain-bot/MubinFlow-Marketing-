# Playbook: cost the post mix

## Trigger
A client's plan holds more than one post type, or the owner asks why
two packages of the same count price differently.

## Why
One piece of content is one post whatever it is (owner, LEDGER 4cl),
yet a film costs about five times a picture
([examples](../examples/package-daily.md)). A fixed price per post
would make picture-heavy clients subsidise film-heavy ones.

## Steps
1. List the plan's posts by type and month. Done when counts sum to
   the package count.
2. Cost one of each type from the map and budgets. Done when each has
   a per-post cost with its lines.
3. Multiply by counts, add the monthly lines. Done when the total
   equals the sum of lines.
4. Show the moves: the price if every post is a picture, and if every
   post is a film. Done when both are on the sheet.
5. If the plan changes (a film swapped for a carousel), re-run steps
   2 to 4 and issue a new sheet.

## Per-post costs from the assumed mix, USD
- Picture about 4.55; carousel about 4.93; 20-second film about 22.52
  (1080p Seedance is 14.48 of it).
- Monthly lines (plan, report, research, share) about 5.43.

## Decision points
- A film over 30 seconds: scale generated seconds and add the
  Colourist run; do not use the 20-second figure.
- A post that is a story: cost it as the picture it is, or the film.

## Quality gate
The all-pictures price is under the mixed price, which is under the
all-films price; if not, an input is wrong.

## Output
The sheet's mix block and sensitivity lines.

## Failure modes
Rounding counts so the mix sums to the wrong total; pricing a
carousel as one still.

## Effort
Ten minutes once the per-post costs exist.

## Choosing
- Fits: any plan with two or more post types, or a question on why
  two same-count packages price differently.
- Does not fit: a single-type plan (the map and budgets suffice) or a
  shoot (a field-work line, apart).
- Near alternative, one average post cost: correct only when the mix
  is stable over months and sheet and client agree; otherwise it hides
  the film share. Not chosen as the default.
- Show the all-pictures and all-films bounds whenever the mix is
  assumed, not given: the client's real plan lands between them.
