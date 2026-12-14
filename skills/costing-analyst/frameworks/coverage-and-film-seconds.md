# Coverage and film seconds

Use on every film line. A film is priced on the seconds the host
generates, not the seconds delivered. Coverage is planned: the shots
a film needs are made several times and the best take is cut in
(owner, LEDGER 4de, 4fa). A 30-second film is six shots of 5
seconds, each made more than once; it is never six clips.

## Three shot classes and their takes
- **Hero**: the product, the building, the dish, the one thing the
  film is about. 3 takes for each shot kept (3:1).
- **People**: faces, hands, teeth, bodies, crowds. 4 takes (4:1);
  the hardest subject for every video model, so the most takes.
- **Plates**: skies, water, streets, textures, anything with no
  subject to hold. 2 takes (2:1).

A ratio is generated seconds for each delivered second. These are the
planning ratios of the agency's own plan; a measured ratio on a
client's account replaces one, named on the sheet and told to the
Operations Manager.

## The formula
- Delivered seconds of a shot = its length (5 seconds unless the
  storyboard says otherwise).
- Generated seconds = delivered seconds x ratio of its class.
- Billed seconds = generated seconds / 0.9 (the first-pass rate,
  LEDGER 4de: one generation in ten fails before it is cut).
- Seedance line (USD) = billed seconds x published rate a second.

Two lines on the sheet keep the allowance and the takes apart:
1. First pass: delivered seconds x rate / 0.9.
2. Coverage takes: delivered seconds x (ratio - 1) x rate / 0.9.
Their sum is delivered x ratio x rate / 0.9.

## Worked: a 30-second film, 1080p, USD 0.6518 a second
Storyboard: six shots of 5 s; two hero, two people, two plates.
- Generated: 5 x (2 x 3 + 2 x 4 + 2 x 2) = 5 x 18 = 90 s.
- Billed: 90 / 0.9 = 100 s. Seedance: 100 x 0.6518 = USD 65.18.
- First-pass line: 30 x 0.6518 / 0.9 = 21.73. Coverage takes: 43.45.
- The same film cut as six single clips would show 21.73 and
  under-cost it by two thirds.

Worked, a 20-second product film (four shots: two hero, two plates):
5 x (2 x 3 + 2 x 2) = 50 s; 50 / 0.9 = 55.56 s; x 0.6518 = USD 36.21
(first pass 14.48, coverage 21.73). The film as a whole is USD 44.25
with its Claude run, four start stills, voice, music and the read.

## Film cost by length, USD, 1080p, rate card read 2026-12-10
Default classes when there is no storyboard: shots of 5 s, hero half
the shots rounded down, the rest plates. Generated seconds = 5 x (3 x
hero + 2 x plates); billed = generated / 0.9. Columns: delivered
seconds, hero+plates, generated seconds, Seedance, Claude film run,
stills, voice+music+read.

| s | H+P | Gen s | Seedance | Claude | Stills | V,M,R | Film |
|---|---|---|---|---|---|---|---|
| 20 | 2+2 | 50 | 36.21 | 7.46 | 0.44 | 0.15 | 44.25 |
| 25 | 2+3 | 60 | 43.45 | 7.46 | 0.54 | 0.18 | 51.64 |
| 30 | 3+3 | 75 | 54.32 | 7.46 | 0.65 | 0.21 | 62.64 |
| 40 | 4+4 | 100 | 72.42 | 7.81 | 0.87 | 0.27 | 81.37 |
| 45 | 4+5 | 110 | 79.66 | 7.81 | 0.98 | 0.30 | 88.75 |
| 60 | 6+6 | 150 | 108.63 | 7.81 | 1.31 | 0.39 | 118.14 |

Method: a table is a check, not a price. A real film uses its own
storyboard classes, and a month's month lines (5.43) are added once.
Take only the first-pass part (delivered x 0.6518 / 0.9) when a sheet
states one take a shot; the 20 s film is then 22.53, not 44.25.

Where the Colourist run sits: one run, USD 0.345 (8 steps), on the
film's Claude line, added once to a film over 30 seconds. The 40, 45
and 60 s rows carry it (7.46 + 0.345 = 7.81); 20, 25 and exactly 30 s
do not. It is never added for each shot or take, and a hybrid cut
counts it once for the whole film.

## Start stills and the rest of the film
- One start still a shot, not a take: the takes of one shot share it.
  A 30-second film is six stills.
- Voice, music and the Gemini read are priced on delivered seconds;
  they are not repeated for takes.
- Claude runs are counted once for the film ([counts](token-budgets.md)).
- The Colourist run is added for a film over 30 seconds (see the
  table above for where it sits).

## Steps
1. Take the storyboard or, where there is none, write the shot list
   from the brief: shots, length, class. Done when every delivered
   second belongs to a class.
2. Multiply by the ratios. Done when generated seconds are on the
   sheet beside the delivered seconds.
3. Divide by 0.9, multiply by the rate, split into the two lines.
4. State the classes in the mix block, so a change of class moves
   the price from one place.

## Decision points
- No storyboard: classify by the brief's subject (a product film is
  hero and plates; a founder or customer film adds people) and write
  the classes on the sheet as an assumption.
- A film that is all plates (a skyline flythrough): ratio 2:1 applies
  to the whole; say so.
- A film of 3D or Blender shots: GPU time, not this rule
  ([GPU lines](gpu-render-lines.md)).
- Plates from a live shoot are not generated: they carry no ratio
  ([hybrid](hybrid-shoot-and-quotes.md)).

## Rivals' films, read once (LEDGER 4fa)
Watching a rival's video is a Gemini read of that film, once. It is
its own monthly line, never inside a post and never repeated for a
language or a platform.
- One read = (seconds x 100 + 1,115 tokens of method) x USD 4 per
  million in, plus 988 tokens out at USD 20 per million [S5].
- A 45-second rival film: 5,615 in, 988 out = USD 0.042.
- Add one ScrapeCreators credit to get its address: USD 0.0019
  [S8]. Twelve films of 45 seconds: 12 x 0.0441 = USD 0.53.
- The notes are kept and reused all month; a rival film is not read
  again until it is posted again.

## Failure modes
- Pricing delivered seconds as generated seconds.
- Applying 0.9 and the ratio as two separate haircuts of the
  delivered figure (30 x 0.9 x 3).
- Charging a still for every take.
- Putting the rival reads inside a post, so they multiply with the
  mix.

## Choosing
- Classes by what is on screen, not by how hard the brief feels:
  hero 3, people 4, plates 2 as the plan; a measured ratio replaces
  one, named. Does not fit: a rendered shot (GPU line, no takes) or
  an outpaint (a pass on a made film).
- A film with no storyboard: use the assumed mix of classes, say so,
  and show the all-plates and all-people bounds.
- Near alternative, a flat three takes a shot: simple, but plates are
  overpriced a third and people underpriced a quarter.
