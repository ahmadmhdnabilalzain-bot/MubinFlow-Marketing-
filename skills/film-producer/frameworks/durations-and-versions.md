# Durations and versions

Verified: 2026-12-14

Read when a piece is to run in more than one length, language or shape,
or when a client asks "can we also have a 15?". It fixes how long each
cut is, how many files that makes, and what each costs. Platform limits
are not copied here: the numbers a platform accepts and delivers live in
`platform-specs`
([delivery ceilings](../../platform-specs/delivery-ceilings.md));
this file decides which of them the piece uses.

Citations: `[S-p3-1]` YouTube Help, video ad formats (retrieved
2026-12-11). `[judgment]` is a producer's rule of thumb, tested on the
first live piece and revised from the result.

## The rule

One story, one master, nested cut-downs. Plan the longest cut first, then
make every shorter cut a subset of it, never a speed-up of it.

1. List destinations, as in
   [plan the deliverables](../playbooks/plan-the-deliverables.md).
2. Give each destination one duration from the table below.
3. The master is the longest duration; every shorter cut keeps the same
   first shot, the same hook, the same last frame and the same price line.
4. A version needs no new paid shot unless the table says so; if it does,
   the shot is a declared step before sign-off, never added later.

Use it when one idea serves several placements. Do not use it when the
placements need different ideas (a 6 s bumper that must sell one fact and
a 60 s story that must build trust are two pieces, each with its own
plan and estimate).

## Duration by destination

All lengths in seconds; the first column is what a plan asks for, the
second is the platform's published limit, read from `platform-specs`.

- Reel or Short, organic, hook-led: ask 30 to 45 (up to 60); aim 45 if
  the client names no length. Stories-style recap: 15. An explainer or
  product story run as a Reel keeps 30 to 45; past 45 only a story with
  a turn earns it [judgment].
- YouTube bumper: ask 6; the format is 6 seconds with 5 as the minimum
  [S-p3-1]. One picture, one line, one brand. It is a poster that
  moves, not a trailer.
- YouTube skippable in-stream: the viewer may skip after 5 seconds
  and there is no maximum [S-p3-1]. Ask 15 to 30 and put the brand
  and the promise inside the first 5 seconds, because that is all a
  skipper sees [judgment].
- YouTube non-skippable in-stream: 15 to 60 depending on the campaign
  subtype [S-p3-1]. Ask 15 unless the story needs more.
- YouTube Shorts: under 60 recommended [S-p3-1]; reuse the Reel cut.
- Paid Reels and Stories: ask 15 (the common recommended length for
  action and reach campaigns; read the ad file in `platform-specs` for
  the placement).
- Landscape website hero loop: ask 8 to 20, seamless loop, no sound
  needed, no end card [judgment].
- Digital outdoor screens: the network loops advertisers (commonly 60 to 120
  seconds across the loop); the spot is 6 to 10, one idea, text readable
  at a glance, no sound [judgment]. Slot length is the network's: ask
  the host for it, never assume it.
- Cinema or broadcast: 15, 20, 30 and 45 are the lengths a buyer
  expects; ask 30 as the master and 15 as the cut-down [judgment].
  A trailer or a hero film has its own rules: see
  [plan a cinema trailer](../playbooks/plan-a-cinema-trailer.md) and
  [plan a hero film](../playbooks/plan-a-hero-film.md).

## The nest

Build the cuts as nested sets, the shortest inside the longest:

- 6: shot 1 (the hook) + the product or promise + the brand. 3 shots at
  most, 2 s a shot.
- 15: the 6 + one proof shot + the call to action. 5 to 8 shots.
- 30: the 15 + the turn (the problem, the change) + a second proof.
  8 to 14 shots.
- 60: the 30 + a human moment + the offer in full. 14 to 24 shots.

Average shot length: 1.5 to 3 s for social, 3 to 5 s for a brand film
[judgment]. Shots per cut is the length divided by that average, rounded
to a whole shot; write the count in the plan so the generation budget can
be counted. A generated clip is made at 5 to 10 s and trimmed (see the
clip lengths in `generation-specialist`'s model-facts file); a 2 to 3 s
shot therefore uses 30 to 60 per cent of the clip made, and the rest is
paid for and not seen. Ask for the shortest clip the model offers that
holds the shot.

A cut-down earns its place by keeping the story's turn, not by dropping
the middle: if cutting from 30 to 15 loses the turn, make the 15 its own
shorter story using a subset of the same shots.

## Words per cut

A spoken line is budgeted before it is written (a script longer than the
cut is the commonest failure in a first plan).

- Commercial pace: about 2.5 English words a second, never above it in a
  generated shot; a slow read with breath is 2. So a 15 s
  cut holds about 26 words after 2 s for the brand sting; a 30 s cut
  about 56; a 6 s bumper 6 to 8 [judgment].
- Arabic reads a little slower, about 2 words a second; write it, time
  it, and keep to the timed take [judgment]. A
  bilingual piece is two scripts timed separately, never one script
  translated word for word.
- Words on screen: 3 to 7 words a title, held 1.5 s plus 0.3 s a word
  [judgment]. Arabic titles are set by the renderer (route "drawn in
  code"), never asked of a model.

## Versions by language

- English and Arabic are two edits. Same footage, same picture lock,
  different voice, titles, end card and caption file. Arabic text runs
  right to left; the end card layout is mirrored, not flipped, so a logo
  never reverses.
- Each order asks the client for the language or languages (5bf); what
  they choose is planned. The studio's end cards are built for `en` and
  `ar` today, so another language goes to the Account Manager before the
  plan is signed: never dropped or swapped.
- A Ramadan or Eid version is a re-cut of the master with its own end
  card and, if the brief asks, one added shot; plan it in the first
  calendar, not the week before. Evening viewing shifts in Ramadan; see
  [UAE angle](../uae.md).

## Versions by shape

Shape is the aspect ratio. The master has the ratio of its main
destination; the others are reframed in the edit.

- From a 16:9 frame, the widest crop that keeps full height is 56.3 per
  cent of the width for 1:1, 45.0 per cent for 4:5 and 31.6 per cent
  for 9:16. If the action sits inside the middle third, a 9:16 reframe
  is free; if it does not, plan a second composition [judgment].
- Safe zones for titles are the platform's (see `platform-specs`): the
  top and bottom bands of a vertical placement are covered by the app.
  Keep titles inside the middle 60 per cent of the height until the
  placement's file says otherwise [judgment].
- A generated clip is made once, at the master ratio. Do not ask the
  model for a second ratio of the same shot; it is a new shot with a new
  face, and costs as one.

## Counting versions and cost

Files = destinations. Edits = languages × durations. Reframes cost
nothing but time; edits cost the editor's hours; only new shots cost
money. Write the count in the plan before the estimate is fixed.

- 3 destinations, 2 languages, 3 durations: up to 18 files, but 6
  edits (2 × 3), each exported at up to 3 shapes.
- Hook alternates: at most 2 alternative first 3 seconds per piece, made
  as a class of shots with their own attempt budget [judgment]. A
  third is a new piece.
- A language added after sign-off is an edit, not a shot; a cut added
  after sign-off that needs a new shot is refused until a declared step
  covers it.

## File naming

`<piece-id>_<destination-id>_<lang>_<ratio>_<seconds>s_v<n>`, for
example `c0142_D1_ar_9x16_15s_v1`. One place records each file's
fingerprint at delivery; the edit list names the cut it came from.

## Worked mini-example

Rimal Roastery, one batch, green bean to cup: the client names 22 s
vertical for
the Reel (D1). The 15 s cut keeps the bean pour, the roast, the cup and
the offer; the 6 s bumper keeps pour, cup and brand. Three durations in
two languages are 6 edits and 6 files; no new shot, so the estimate does
not move. The 22 s is made first because every shorter cut is a subset
of it.

## YouTube lengths, read again 2026-12-14 [S12711] [S12712]

Two vendor pages, read today, do not agree on every format; the newest
reading governs and the disagreement is kept.

- Bumper: Google Ads Help says non-skippable, 5 to 6 seconds
  [S12711]; YouTube Help says up to 6 seconds [S12712]. Plan 6.
- Skippable in-stream: skip after 5 seconds; no maximum length, under
  3 minutes recommended [S12711][S12712].
- Non-skippable in-stream: 15 to 60 seconds by campaign subtype
  [S12711]; 15 or 20 seconds by regional standard, 30 on TV only
  [S12712]. The UAE figure is not shown on either page: read the
  campaign's own format screen on the day.
- Shorts ads: under 60 seconds recommended [S12711].
- Masthead: no maximum, more than 10 seconds recommended [S12711].
- In-feed: no maximum [S12711].

A cut-down plan that uses the table above is still right; what changes
is that "ask 15" for non-skippable is safe under both readings, and a
20 or 30 second ask must be checked against the placement.

## Choosing

- **One master, nested cut-downs** fits one idea in many placements. It
  does not fit placements with different jobs (a 6 s bumper and a 60 s
  trust story): those are two pieces.
- **Ask 15 for non-skippable** fits every reading above; ask 20 only
  when the format screen shows it for the campaign.
- **Re-cut from the hook** fits a bumper. A 6 s cut made from the
  middle of a long film has no subject in its first frame.
- **A second composition for 9:16** fits a product at the edge of a
  16:9 frame; a free reframe fits an action in the middle third.

## When the standard move is wrong

- Speeding a 30 to make a 15: the voice goes shrill and the turn is lost.
  Re-cut instead.
- A 6 s bumper cut from the middle of a longer film: the first frame has
  no subject. Cut it from the hook.
- One master for a placement with a hard 5 s skip: the promise is at 8 s.
  Move it inside 5.
- Reframing a 16:9 shot to 9:16 when the product sits at the edge: the
  product is cropped. Plan the vertical shot separately.

## What to check first when a version fails

1. First frame: has it a subject? 2. Length against the platform file.
3. Words against the budget. 4. The title zone against the safe zone.
5. The Arabic end card against the mirrored layout.
