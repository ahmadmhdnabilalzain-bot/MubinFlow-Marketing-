# Playbook: write or return a film brief

Verified: 2026-12-14

## Trigger

A film is asked for and no brief exists, or a `video-brief` arrives that
cannot be cut as written: equal time blocks, no sizes, no voice sync, no
sound, an ending with no arrival, a stock sequence, or a fallback that
fakes a place or a person.

## Inputs

`creative-brief`, `copy-deliverable`, `arabic-brand-sheet`,
`production-plan`, the place and its reference photographs, the
character sheets from the `generation-specialist`. The shared
[video-production](../../video-production/SKILL.md) pack.

## Steps

1. Fix the rate and the length in frames first (24 for cinematic, 30 to 60
   new frames for other movement, 25 only where a screen's sheet asks; never
   mixed). Done when the length is a frame count.
2. Write the arrival before anything else: the event in the last 2
   seconds that pays the reason to stay. If the idea is a meeting, the
   other person arrives on screen. Done when it is a verb in a frame.
3. Cut the film into blocks of unequal length by what changes: a block
   per shot, the opening short, the arrival longest. Five equal blocks
   are a template, not a film. Done when no two blocks match without a
   reason written beside them.
4. For every block give size, lens, height, move and the light (source,
   direction, hour). "Wide, slow push" is not a shot. Done when a shooter
   or a generator could frame it without asking. Name the craft lines
   used in one line, "Craft lines used:", from the craft index (
   `../../generation-specialist/frameworks/craft-camera-colour-index.md`).
   Example: CAM-SZ-1, CAM-MV-2, CAM-LT-1, CAM-CT-3, CAM-CR-5, CAM-CR-7,
   CAM-CR-9 (cuts, sound joins and the held end frame).
5. Set the voice against the picture line by line: first syllable at a
   frame, end at a frame, the picture under it, the word that lands on a
   cut ([cut to voice and music](cut-to-voice-and-music.md)). Arabic
   reading time is longer than English (reading
   time (`../frameworks/reading-time.md`)). Done when each line has two
   frames.
6. Write the sound as the film's music: bed, spot sounds with frames,
   silence with frames, loudness target. Done when a sound designer can
   build it with no question.
7. Name the place: one real place, the hour and the light, with a
   reference. A city cut (road, lift, bridge, door) is the category's
   connective tissue and is replaced by shots only this venue can give
   (the drum, the pour, the water's actual light at the named hour).
   Done when a stranger could not shoot it elsewhere.
8. People are AI characters, each with a sheet id, held across shots
   (the `generation-specialist`'s AI-characters playbook), or a real person
   shown only by the client's own photo or footage with consent.
   Never write "real talent" or "a generated fallback if the shoot fails"
   in one line: one route per shot.
9. Run the five tests on the template. Fix a failing test; do not note it.
10. Strip costs, plan terms and anything internal; the page can go to the
    client. Done when no price, credit or margin appears.

## Decision points

- A brief arrives with an arrival missing: return it to the Creative
  Director with the one-line ending you propose; do not invent it silently.
- The length does not hold the voice: cut a line, not the arrival.
- A stock shot is the only idea left: it is not used (no stock); ask for
  the venue's own.

## Output

A filled [film brief](../frameworks/film-brief-structure.md), or a return note
naming each missing field and the frame it belongs to.

## Failure modes

- Equal blocks with different nouns; a payoff promised and never paid.
- Voice written as a paragraph, not as lines with frames.
- Sound listed as "music" or "a buzz": nothing a person can build.
- A place named once in shot 1 and then forgotten.
- A fallback that swaps a real place or person for a generated one.

## Effort

Forty minutes for a 15 s film; ten to return a brief that fails.

## Choosing

- **Return a brief with no arrival** to the Creative Director with a
  one-line ending you propose; inventing it silently is rejected.
- **Cut a line, not the arrival** when the length does not hold the
  voice.
- **The venue's own shot** fits a place that is real; a stock shot is
  never used.
- **Sizes, voice sync and sound in the brief** from the start; blocks of
  equal time are rewritten to the shape of the idea.
