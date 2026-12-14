# Film recipes

Verified: 2026-12-14

Read this to make a known kind of film piece. Each recipe is tested
reasoning, not a promised outcome: bench each on the client's product
before selling it [judgment]. Clients are fictional (fixture clients).

## 1. Product hero loop (Rimal Roastery bag, 5 s, 9:16)

- Route: Seedance 2.5 image-to-video from a clean packshot, 720p,
  `generate_audio` false [S16].
- Prompt: "Slow orbit around the bag on a pale oak counter, 40
  degrees, soft window light, steam rising from a cup behind,
  shallow depth."
- Check: label legible in every sampled frame; loop point matches.

## 2. Pour and steam (cold brew, 6 s, 16:9)

- Route: Seedance 2.5 text-to-video with a reference for the glass,
  or Kling 3.0 Pro. Prompt names the vessel, height and liquid
  colour. Audio on with "ice clinking" [judgment].

## 3. Reveal with last frame (Sahaab Skin Clinic, room, 8 s)

- Route: image-to-video with `end_image_url` (Seedance 2.5) [S16].
- First frame: the empty treatment room; last frame: the same room,
  lit. Prompt: "Light brightens gradually; camera pushes in slowly."
- No faces, no treatment shown, no outcome claims: regulated (uae-
  use.md).

## 4. Multi-shot story (Daleel Home Care, 20 s, 9:16)

- Route: four 5 s shots, each from a still; same character still
  across all; cut in the edit. Not one 20 s prompt.
- Beats: fault, call, technician arrives, relief. No real person
  likeness; invented technician.

## 5. Cinematic mood film (Tharwa Advisory brand film, 12 s)

- Route: Cinema Studio 4.0, `calm`, `anamorphic`, `soft-cross`,
  `slow-zoom-in`, 720p [S27]; upscale or re-make on Seedance 2.5 for
  1080p.
- Subject: hands on a desk, city dusk through glass; no readable
  documents on screen.

## 6. Edit existing footage

- Route: Seedance 2.5 video-edit; one change per pass; source
  framing is kept [S17]. Use for time of day, colour of a prop,
  background clean-up.
- Other tools (read 2026-12-11, `video-tools-and-editing.md`): Editing
  Room `videoshop_edit` takes text plus a box (`x`, `y`, `w`, `h`,
  fractions of the frame); `videoshop_relight` moves or adds lights;
  Kling 3.0 Omni Edit takes a source, text and up to 4 images;
  Genjutsu object swap for one prop; Video Deflicker for flicker.
- Limits: Editing Room clips 0.5 to 30 s, 480p to 1080p. No public
  sample of a region edit exists: prove it on the failed shot.
- Cost: Seedance edit bills the whole source length; Kling edit
  bills input plus output (a 10 s clip is 20 billed seconds, 18
  Units, against 15 for a fresh 10 s). Edit is not cheaper than a
  redo: say so. Two faults: repair apart, face first, flicker last.

## 7. Extend a clip

- Route: Seedance 2.5 video-extend; `duration` 4 to 30; describe the
  continuing action [S18]. Check the join frame by frame.

## 8. Motion from a real performance

- Route: Genjutsu motion transfer with an approved mascot picture
  [S28]. Source 4 to 30 s.

## 9. Social vertical ad (Rimal Roastery, 15 s, 9:16)

- Route: Seedance 2.5 reference-to-video with 3 product views and one
  lifestyle reference; 1080p; audio on with room tone only; add
  voice-over and Arabic captions in post.

## 10. Ramadan evening atmosphere

- Route: Seedance 2.5 text-to-video, "warm lantern light, low table,
  dates and coffee, no people", 8 s. Add Arabic greeting as overlay.
  Check the calendar and the client's tone first (uae-use.md).

## First test: what each recipe must measure

Never bench with a paid call without a release; when released, run
one pass of 4 to 5 s at the delivery tier and record, per recipe:
1. Hero loop: label legibility in 5 sampled frames; seam at the loop
   point; cost of the quote against the ask.
2. Pour and steam: liquid direction; glass shape stable; sound match.
3. Reveal: both frames matched to the references; the in-between
   move is smooth (no cut); lighting change monotonic.
4. Multi-shot story: same character at the four stills' likeness;
   cut points; total cost of four shots against one long prompt.
5. Cinematic film: which enums changed the look at all (change one
   at a time); text on screen absent.
6. Edit: pixels outside the edit unchanged (difference score on a
   masked area); source audio kept or not.
7. Extend: join frame continuity (frame difference at the seam).
8. Motion transfer: hand and foot artefacts; face match to the still.
9. Vertical ad: safe-zone crop at 9:16; audio level; label at 1080p.
10. Ramadan mood: no people, no daytime eating, no text; tone is
    checked by the reader panel and the client releases.
The reasoning behind each recipe is in its Route line: use the model
whose schema carries the control the recipe depends on (last frame,
references, camera enums, source video). If the first test fails the
measure twice, change route, not wording.

## Delivery checks for every recipe

Resolution and ratio as ordered; no garbled text; no extra fingers;
label legible; audio as intended; file hash and request id logged;
copied to client storage (files-and-retention.md).

## Choosing a recipe

- Hero product loop for social: recipe 1 (5 s, 9:16), the cheapest
  and the one a client reviews in a minute.
- A story with a beginning and an end: recipe 4 (multi-shot) only
  after recipe 1 passes, since errors multiply across shots.
- Existing footage to change: recipe 6 (edit) or 7 (extend) on
  Seedance 2.5; never regenerate footage the client filmed.
- A presenter's gesture on a mascot: recipe 8 and the Genjutsu file.
- A seasonal mood: recipe 10 (Ramadan) with the calendar and sector
  limits checked first.
- Not suited: any recipe with a person's likeness without a release;
  the recipes name fictional clients and none uses a real face.

## Traps

- Recipe 4: multi-shot durations are summed for billing on Kling 3.0
  [S17440].
- Recipe 6: the source video for Kling O3 edit must be 15.5 seconds
  or less and 200 MB or less [S17441].
- Recipe 7: Seedance extend counts the source toward the 10-video
  limit [S17438].
- Any recipe: public URLs only; `asset://` is refused [S17436].
