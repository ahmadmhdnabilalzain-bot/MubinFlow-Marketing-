# Playbook: plates for a cinema trailer

Verified: 2026-12-11

## Trigger

A trailer, teaser or title sequence for a film in cinemas, where the
Film Editor holds a locked cut map and you make the plates the cut
needs. For a social cut of the same film, stop: it is made at the
network's delivery size ([settings and cost](settings-and-cost.md),
LEDGER 4dc). The numbers here are for the cinema job only.

## Inputs

The locked cut map (shot, length in the cut, what it needs), the
reserve with its hold, the free generations on the plan, consent rows,
the client's approved stills, the film's frame rate and ratio.

## Steps

1. Count the work. Plates are made one per shot, never one per scene.
   Made length = cut length + handles. Handles are 1 s at each end
   (2 s in all) unless the editor writes otherwise: 36.0 s usable in 14
   plates is 36.0 + 28.0 = 64.0 s made. Done when each plate row shows
   cut, handles and made length.
2. Price it in made seconds, not usable ones. At USD 0.20 a second
   [provisional] one full pass is 64.0 x 0.20 = 12.80. Add the repairs
   (the plates the first look already failed, each at made length) and
   the worst case: every plate twice, 25.60. The worst case plus the
   15 per cent hold must sit inside the reserve. Done when the table
   shows first pass, repairs, worst case, hold, reserve.
3. Order by risk, hardest first. Faces that turn, particles, crowds,
   falls and rolls go first and take the free generations; an easy
   wide that fails costs little. Done when the free generations are
   named against the plates.
4. Frame and rate. Set `aspect_ratio` to the nearest ratio the model
   lists (21:9 for a scope trailer) in the field, never as words in the
   prompt. The model's own frame rate is read from the render; the
   conform to 24 fps is declared to the editor, not asked of the model.
   Scope is 2.39:1; a cinema container for it is 2048 by 858 (SMPTE
   ST 428-1, DCI), so a 21:9 frame (2.33:1) is cropped by about 2 per
   cent top and bottom: keep faces and the action inside the middle 90
   per cent of the height. The upscale to the container is the
   finishing house's step, with a written brief; you make no 4K and no
   "studio grade" claim [S94][S95].
5. Handles are real action, not padding: the first and last second
   carry the same light and a slow, continuing move, so the editor can
   slide the in and out. A plate whose handles hold a different face or
   a cut-off move is refused. Done when the first and last second are
   accept rows.
6. Words in frame are never made by a model. A title or date plate
   leaves a clean area; the designer sets the type, right to left and
   left to right as the brief says; the sound is the Sound Designer's.
7. Delivery to the editor: plates only, no sound (`audio` off), neutral
   grade, no grain and no "cinematic" in the prompt (the colourist and
   the finishing house add the look). The note lists the frame rate,
   the handles, the `served_model` of each render and the plates made
   to be replaced if a payoff cannot be shown.
8. Anyone who must look like a real star: written consent that names
   AI generation, or an invented person. A contract for live action
   does not cover it; stop and tell the Director ([people and
   consent](people-and-consent.md)).

## Choosing

- One plate per shot, priced in made seconds, hardest first.
- Plates with no sound and neutral light for the editor to grade.
- Words in frame: never made by a model; set by the designer.
- Near alternative: stock plates; fit generic atmosphere, not a plate
  that must match a named star or location.

## Decision points

- One long pass for a climax is refused: a 45 s pass costs USD 9.00 a
  throw, a fault rate of two to three a clip makes a redo the norm and
  one fault costs the whole climax; the editor needs plates. A short
  multi-shot pass is allowed for a quick-cut montage, after a one-shot
  proof passes.
- Prime or the standard model: use the standard model that has proof
  here; read `served_model` on every render.
- Hard physics (falls, rolls, crowds): plan the implied version at once
  ([hard subjects](crowd-people-and-contact.md)).

## Output

The plate rows of the `generation-plan`, the money table, the free
generation list and the note to the editor and the sound designer.

## Failure modes

- Pricing usable seconds and running out at the repairs.
- 21:9 written in the prompt and the field left on a default.
- Handles that hold a different face.
- A star's likeness on a live-action contract.

## Effort

Two hours to plan 14 plates; a minute a plate to check.
Example: [trailer plates](../examples/glass-ferry-trailer-plates.md).

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Kling 3.0 image to video: prompt shots as shot n, seconds, words; 1 to 6
  shots, each at least 1 s, summing to the total, 512 characters a shot; up to
  3 Elements written @name, no name inside another; first frame at least 300
  px, up to 50 MB, ratio 1:2.5 to 2.5:1; a last frame needs a first; 720p,
  1080p or 4k, 3 to 15 s, audio native or off [S16410].
- Runway lists 78 models by id, among them kling_4 (3 to 30 s, 720p or 1080p)
  and gemini_omni_flash_1.2 (360p to 4K) [S16409]; per-second credits include
  kling3.0_pro 12 (17 with audio), veo3.1 20 (40 with audio), seedance2_5 480p
  20 [S16408].
- Veo 3.1 preview models (veo-3.1-generate-preview and the fast and lite ones)
  were shut down on 22 October 2026 in the Gemini API; Google points to Gemini
  Omni Flash (gemini-omni-1.2-flash), 3 to 15 s with native audio [S16406].
