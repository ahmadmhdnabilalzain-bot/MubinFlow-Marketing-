# Framework: colour correction and legal range inside the edit

Verified: 2026-12-14

## When to use

Use it when the editor balances shots to see a cut, checks that a file
will pass a delivery's range, or prepares the hand-off to the grade.
The grade itself belongs to the colour-grading pack, not loaded here:
the colour-grading pack is the owner of looks.
It adds numbers to
[colour correction](../../../video-editing/colour-correction.md) and
[scopes](../../../video-editing/colour-scopes-and-transforms.md).

## What the editor does and does not do

Does: exposure and white balance match so shots sit together; one
node or one adjustment layer for a scene; flag shots that cannot match.
Does not: set a look, change the colour space of the project, or crush
the shadows to "pop"; that is the grade's, and it leaves no
headroom for the grade.

## Method 1: range check by numbers

Rule: know the range of the file, then measure it.
Table (EBU R 103, version 3.0): 8-bit nominal 16 to 235, preferred
5 to 246, total 1 to 254; 10-bit nominal 64 to 940, preferred 20 to
984, total 4 to 1019; 12-bit 256 to 3760, 80 to 3936, 16 to 4079
[S7106]. Anything beyond "preferred" is a gamut error; beyond "total"
it clips [S7106]. Video-range chroma runs 64 to 960 at 10-bit
[S7100].
Starting point: measure the finished file, not the timeline; the
encoder can move values. Use a waveform for a look, numbers for a
verdict: `edit-checks.mjs levels 10 1023` says "outside total".
Run here: a gradient converted to video range gave a luma maximum of
940 and minimum 70 at 10-bit (the gradient does not reach black); the
same gradient in full range gave 0 and 1023, which the table calls
out of range for a video file. `ffmpeg signalstats` was the measure.
When to depart: web-only and phone-only deliveries are often judged
by eye on the phone; still keep the master inside range.
Trap: the signalstats page says values are in a 0 to 255 range
[S7107]; at 10-bit the filter returned values up to 1023, so read the
bit depth first. Full-range material labelled as video range looks
washed or crushed; tag it right at import [S7100].

## Method 2: scopes before eyes

Rule: balance with the waveform for level, the vectorscope for hue,
the parade for channel balance, then judge on a calibrated screen.
Starting point: skin tone sits on the skin-tone line of the
vectorscope on most faces; set faces first, then the room. [judgment]
Trap: a laptop in a bright room misleads; do not trust it for contrast.

## Method 3: grade in the edit versus send to the grade

- Resolve: the Edit page and Color page share one project; clip grades
  and timeline grades survive; an adjustment clip colours many shots;
  the cache can store the colour output of a clip [S7100].
- Premiere and Final Cut: colour corrections are effects on the clip;
  send out by XML or AAF, or a round trip; the grade usually
  re-builds from the source. [judgment]
- Rule: the editor's balance is a guide; label it "guide grade" on
  the hand-off.

## Choosing

- Quick match in the edit: fits a same-day event cut or a phone film.
  It does not fit a brand film where colour is the brand.
- Hand to the grade pass: fits any film with a brand colour, skin tone
  concerns or a mixed-camera shoot. It does not fit a 15 s bumper
  against a deadline of hours; one adjustment layer does.
- Range check by number: fits every delivery. Eyes only: fits nothing
  that goes to a broadcaster or cinema.
- Legal range versus full range: legal for the web and TV; full
  only where the delivery says so. The delivery sheet decides.

Related: [Resolve edit page](resolve-edit-page.md), [index](index.md).
