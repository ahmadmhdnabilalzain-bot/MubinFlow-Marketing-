# Design and sound slop

The owner's list is in `docs/standards/ui-bans-2.md`, part C; this
file keeps the method. A yes on any item fails the piece (4se).

## Design

- Tell: default purple, blue-cyan or rainbow gradients on buttons
  or backdrops. Fix: pick the brand colour; a gradient is allowed
  only where it separates one level from another. [S5][S6]
- Tell: glass cards with blur and no visible edge. Fix: solid fill
  or a clear border; blur only for a reason. [S6]
- Tell: everything centred, one rounded card repeated three times,
  the same soft shadow on each. Fix: choose a left edge, vary card
  size by importance. [S4]
- Tell: stock icons and emoji icons as decoration. Fix: real
  photography, a drawn mark or no icon. [S5]
- Tell: a small tracked-out all-caps label above every heading;
  numbered 01 / 02 / 03 markers for a list that is not a sequence.
  Fix: remove, or number only true steps. [S4]
- Tell: one word accented in a headline by colour or italic.
  Fix: let the whole line work. [S4]
- Tell: cream and terracotta, or black and one acid accent, chosen
  because everyone does. Fix: choose from the brand's subject and
  say why. [S4]
- Tell: fade-and-slide entrance on every section. Fix: one
  orchestrated moment. [S4]
- Tell: Arabic set as a flipped English layout: wrong weight, tight
  line height, broken joins. Fix: design the Arabic first-class;
  test line height and weight in the script.
- Tell: gold on black for anything premium. Fix: see
  [Gulf clichés](gulf-cliches.md).
- Remove ornament, never structure: a stripped table that loses its
  rows has failed. [S6]
- The swap test: put a rival's logo on it. If nothing breaks, it
  is generic. [S5]

## Sound, music and voice

- Tell: stock "epic" risers and a whoosh on every cut. Fix: one
  sonic idea; silence as a tool.
- Tell: music mixed over dialogue. Fix: set the music 12 to 18 dB
  below the voice, never under 12; check on a phone speaker.
- Tell: synthetic voice with flat pace, even stress and no breath.
  Fix: rewrite the script for speech; set pace and pauses by hand.
- Tell: Arabic voice with misplaced stress, English name said with an Arabic
  stress or the reverse. Fix: the voice check in the gulf-reader's
  attested-usage check (`../gulf-reader/frameworks/attested-usage.md`).
- Tell: the same cheerful voice for every brand. Fix: cast by
  character: age, accent, warmth.
- Tell: loudness jumps between spots and platforms. Fix: normalise
  social film to -14 LUFS, -1 dBTP; other media to the buyer's
  sheet ([platform-specs](../platform-specs/SKILL.md)).
- Tell: cloned or lookalike voice of a real person. Fix: only with
  licence and consent; label where required
  ([compliance](../compliance/SKILL.md)).

## Failure modes

- Replacing a tell with the current trend: next year's slop. [S4]
- Deleting decoration and leaving a page with no hierarchy.
- Accepting the first generation of music or voice. Make three,
  keep one, say why. No generated music goes into a client piece
  until the music plan that covers agency use is in place.

## Choosing

- A web or app design: strip tells in order of effect: hierarchy,
  then colour, then motion. Check with a squint test [S14710].
- A film or voice job: fix dialogue clarity before any music choice.
- Loudness: social film at -14 LUFS (our choice); a track for a
  streaming service is normalised by the service (Spotify, to
  -14 LUFS under ITU 1770, with the web player and third-party
  devices not normalising) [S14712]. Master to the destination's
  sheet, not to a single number for all.

Traps: removing decoration and breaking hierarchy; a trend swapped
for a tell; assuming every device normalises. A reference gradient or
glass card suits a deliberate brand system and not a default one.
