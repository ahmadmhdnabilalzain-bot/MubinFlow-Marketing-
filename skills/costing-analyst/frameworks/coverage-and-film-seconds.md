# Coverage and film seconds

Use on every film line. A film is priced on the seconds the host
generates, not the seconds delivered. Coverage is planned: the shots
a film needs may be made twice and the better take is cut in (owner,
LEDGER 4de, 4fa; at most two paid makes, 4k). A 30-second film is six
shots of 5 seconds; it is never six clips.

## Shot classes and takes
- **Hero**: the product, the building, the dish, the one thing the
  film is about.
- **People**: faces, hands, teeth, bodies, crowds.
- **Plates**: skies, water, streets, textures, anything with no
  subject to hold.

Every class is planned at 2 takes (2:1). No seat allows a third paid
make. A ratio is generated seconds for each delivered second; a
measured ratio under 2 on a client's account replaces it, named on
the sheet and told to the Operations Manager.

## The formula
- Delivered seconds of a shot = its length (5 seconds unless the
  storyboard says otherwise).
- Generated seconds = delivered seconds x 2.
- Billed seconds = generated seconds / 0.9 (the first-pass rate,
  LEDGER 4de: one generation in ten fails before it is cut).
- Film line (USD) = billed seconds x published rate a second.
- Movement test line: one short test of the hard movement a film,
  5 s of Happy Wan at 480p (USD 0.05 a second) / 0.9 = USD 0.28
  [judgment on the length].

Two lines on the sheet keep the allowance and the takes apart, and
the test is a third:
1. First pass: delivered seconds x rate / 0.9.
2. Coverage takes: the same figure again (the second take).
Their sum is delivered x 2 x rate / 0.9.

## Worked: a 30-second film, Happy Wan at 1080p, USD 0.20 a second
Storyboard: six shots of 5 s.
- Generated: 30 x 2 = 60 s.
- Billed: 60 / 0.9 = 66.67 s. Happy Wan: 66.67 x 0.20 = USD 13.33.
- First-pass line: 30 x 0.20 / 0.9 = 6.67. Coverage takes: 6.67.
- Movement test: 0.28.
- The same film costed as six single clips would show 6.67 and
  under-cost it by half.

Worked, a 20-second product film (four shots): 40 s generated;
40 / 0.9 = 44.44 s; x 0.20 = USD 8.89 (first pass 4.44, coverage
4.44). The film as a whole is USD 17.25 with its movement test,
Claude run, four start stills, voice, music and the read.

## Film cost by length, USD, 1080p, rate card read 2026-12-18
Shots of 5 s. Generated seconds = delivered x 2; billed = generated /
0.9. Columns: delivered seconds, shots, generated seconds, Happy Wan,
movement test, Claude film run, stills (2 tries a shot),
voice+music+read.

| s | Shots | Gen s | Happy Wan | Test | Claude | Stills | V,M,R | Film |
|---|---|---|---|---|---|---|---|---|
| 20 | 4 | 40 | 8.89 | 0.28 | 7.46 | 0.47 | 0.15 | 17.25 |
| 25 | 5 | 50 | 11.11 | 0.28 | 7.46 | 0.59 | 0.18 | 19.62 |
| 30 | 6 | 60 | 13.33 | 0.28 | 7.46 | 0.71 | 0.21 | 21.99 |
| 40 | 8 | 80 | 17.78 | 0.28 | 7.81 | 0.94 | 0.27 | 27.08 |
| 45 | 9 | 90 | 20.00 | 0.28 | 7.81 | 1.06 | 0.30 | 29.45 |
| 60 | 12 | 120 | 26.67 | 0.28 | 7.81 | 1.42 | 0.39 | 36.57 |

Method: a table is a check, not a price. A real film uses its own
storyboard, and a month's month lines (5.43) are added once. Take
only the first-pass part (delivered x 0.20 / 0.9) when a sheet states
one take a shot; the 20 s film is then 12.52, not 17.25.

Where the Colourist run sits: one run, USD 0.345 (8 steps), on the
film's Claude line, added once to a film over 30 seconds. The 40, 45
and 60 s rows carry it (7.46 + 0.345 = 7.81); 20, 25 and exactly 30 s
do not. It is never added for each shot or take, and a hybrid cut
counts it once for the whole film.

## Start stills and the rest of the film
- One start still a shot, not a take: the takes of one shot share it.
  A 30-second film is six stills, 2 tries each (USD 0.059 a try).
- Voice, music and the Gemini read are priced on delivered seconds;
  they are not repeated for takes.
- Claude runs are counted once for the film ([counts](token-budgets.md)).
- The Colourist run is added for a film over 30 seconds (see the
  table above for where it sits).

## Steps
1. Take the storyboard or, where there is none, write the shot list
   from the brief: shots, length, class. Done when every delivered
   second belongs to a class.
2. Multiply by 2 takes. Done when generated seconds are on the
   sheet beside the delivered seconds.
3. Divide by 0.9, multiply by the rate, split into the two lines,
   and add the movement test line.
4. State the classes in the mix block, so a change of class moves
   the cost from one place.

## Decision points
- No storyboard: classify by the brief's subject (a product film is
  hero and plates; a founder or customer film adds people) and write
  the classes on the sheet as an assumption.
- A film that is all plates (a skyline flythrough): 2:1, as for any
  film.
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
- Name each shot's class by what is on screen; every class is 2 takes,
  and a measured ratio under 2 replaces it, named. Does not fit: a
  rendered shot (GPU line, no takes) or an outpaint (a pass on a made
  film).
- A film with no storyboard: write the shot list and say on the sheet
  that it is assumed.
- Near alternative, more takes for faces: not allowed (4k); a shot
  that fails twice is re-planned, not made a third time.
