# Playbook: apply the mark in the world (signs, scenes, sound, lockups)

Verified: 2026-12-14

## Trigger

A mark is chosen or in routes and the client needs to see or order it
in use: a sign, a van, a set of scenes, a sound, a name-and-tagline
lockup. The output is the "mark in use" sheet, handed to the sign
maker, the wrap printer, the sound designer agent and the Graphic
Designer.

## Inputs

The mark files, the brief, the zones and the distances, the
approver for the site, the touchpoints that make sound, the tagline if
there is one.

## Steps

1. List the touchpoints: sign, vehicle, screen, print, sound. Done
   when each has a size, a distance and a lit state.
2. Draw the lockups the zones need ([signage](signage-and-livery.md),
   [lockups](naming-and-tagline-lockups.md)): horizontal, stacked, small
   master. Done when the zone ratio is written beside each.
3. Compute letter heights and the glance distance
   (`mark-checks.mjs letter`, `glance`). Done when each sign has a
   height in mm and the factor used.
4. Colour pairs: `mark-checks.mjs contrast` for text and graphics,
   and the luminance step for any pair that carries meaning
   ([colour meaning](colour-meaning.md)). Done when the ratios are on the
   sheet.
5. Scenes ([mock-ups](mockups.md)): three to five, the same for
   every route, each with a source and licence line.
6. Sound: where it plays, the brief of three descriptors, the
   loudness convention asked ([sonic logo](sonic-logo.md)). Done when
   the sound designer's brief is complete.
7. The authority and landlord line for each sign: who approves, the
   rule read, its date. Done when no sign is "to be confirmed".
8. Assemble the sheet and run the gate.

## Quality gate

- Every sign has zone ratio, cap height in mm, minimum stroke asked
  from the maker, and the lit state.
- Every colour pair has its ratio; no pair of meaning rests on hue.
- Scenes use the same set for every route and no real brand or person.
- The sound brief names playback place, loudness convention and rights.
- Each rule read from an authority names the emirate and the date.
- No claim that a sign is permitted; only "the rule read says".

## Worked example (invented)

Safwa Laundry, a six-branch laundry in Abu Dhabi (invented). Zone: 5.5
m wide by 0.9 m high, so 6.1 to 1: horizontal lockup only; the stacked
form goes to the projecting sign (85 x 65 cm, 0.55 m2, an example
under the 0.56 m2 cap in the Abu Dhabi regulation [S8307]). The nearest road
approach is 40 km/h: `glance 40` gives 33.3 m, so 133 mm letters at 4
mm per metre [judgment]; the fascia gives 0.9 m, so the lockup's cap
height fits. Colours: navy on white 11.44:1; the gold accent on
white measures 1.96:1 so gold carries no text and appears only as a
shape beside the navy. Sound: none for the first year; a silent
version is the brief's answer. The sheet names the authority (the
Abu Dhabi Department of Municipalities and Transport rules, version
5.0, read 14 December 2026) and states that the second language
line in the regulation must be read with the authority.

## Choosing

- Full sheet (all five touchpoints): fits a new brand or a rebrand with
  signs and vehicles; fails a small online-only business.
- Sign sheet only: fits a shop opening; fails a brand with a sound or a
  fleet.
- Scenes only: fits a route round; fails a sign order.
- Lockups only: fits adding a tagline to an existing mark; fails a new
  mark.
Why not the nearest alternative (4gx): sending the master file alone
makes the sign maker choose the sizes, weights and colours.
Guidance for marketers, not legal advice.
