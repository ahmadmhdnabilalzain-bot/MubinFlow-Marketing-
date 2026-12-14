# Recipe: Seedance 2.5 (and 2.0, Flash, Ad Multiplier)

Verified: 2026-12-10

The worked examples here (a copper roaster, a barista, an apron, dented
rims) show the shape of a spec. They are not defaults: take every prop,
colour and detail from the client's own brief and pictures.

Use when a shot or a clip up to 30 s needs references with roles, sound,
an edit or an extension. Facts: `docs/benchmarks/higgsfield/video-seedance.md`
[S92]. Ten best-viewed samples with shot lists:
`docs/benchmarks/higgsfield/samples-seedance.md` [S89]. The vendor's own
recipes are in [cookbook part 2](higgsfield-cookbook-2.md); this adds
what the live schema and the samples show. Bar:
[sample patterns](sample-patterns.md).

## Settings, in order

1. `mode`: `t2v` (words only), `omni_reference` (any image, video or
   audio reference, first or last frame), `video_edit`, `video_extension`.
2. `resolution` 1080p for delivery, set in the field. No 480p draft, no
   Flash (`LEDGER.md` 4db). No 4K unless the client asks in writing
   (4dc); the pages disagree on 4K, so prove it first (see the
   [index](higgsfield-index.md)). Never hope at 720p.
3. `duration` 4 to 30 s, whole seconds. One clip, one place, one cast.
4. `bitrate_mode` high for delivery. `generate_audio` on.
5. `aspect_ratio` set in the field, never only in words.
6. References by role: `start_image`, `end_image` (on the host, in
   `omni_reference` only; the API's image-to-video page names the same
   last frame `end_image_url`, schema note in `seedance-2-5.md`, 2026-12-10),
   `image_references` (30 in all with the frames), 10 video, 10 audio.

## Prompt structure (labelled blocks beat one paragraph)

The best viewed clips used labelled blocks. Write:

1. **Format line**: length, live action or animation, hard cuts or
   one continuous move. "20 s, live action, hard cuts, real time." No
   ratio: it is a plan-block setting in `aspect_ratio`, never prompt
   words (rule N6, `prompt-method.md`).
2. **Subject and look**: who and what stays the same, in visible parts;
   one palette line (a leading colour and its ground); film stock or lens.
3. **Reference map**: "Image 1 is the barista's face and hair: keep it
   exactly. Image 2 is the copper roaster: keep its shape and the dents."
4. **Action by beat with times**: 0 to 4 s, 4 to 9 s ...; one action per
   beat; cause before effect.
5. **Camera**: one move per beat, said plainly (push-in, whip pan,
   locked macro, overhead hold); say if the lens zooms or the camera
   travels.
6. **Sound inside the beats**: what is heard, what is silent, who speaks,
   the line in quotes. State "no music" or "no captions" if so.
7. **Exclusions**: no words on screen, no logos drawn by the model, no
   gore; the things that must not change.

What the top clips do, read as method (not as wording to reuse):
a transition rule that every cut matches on one colour or one shape
(layer 2, the join: SE01); a spatial layout map repeated in each beat
(layer 3, setting); time markers per cut and a speed rule per shot
(layer 4, measured quantities) [S89][judgment]. See
[prompt method](prompt-method.md).

## The method at work: a 15 s product film (fictional client)

Intent: a buyer sees the tin is warm and real, and wants the cup.
Beats: lid lifts (cause: her hand) then beans fall (cause: the scoop)
then the pour settles; the last held frame carries the tin.

Layer 3, the spec, model-free, for beat 2 (the others use the same
fields):

```
subject:  barista, face and hair from ref 2 | holds: face, apron
action:   scoops beans into a copper roaster because the order is up
camera:   medium, side-on, locked | end: beans settled
lens:     50 mm, waist height | light: window, left, warm, dusk
setting:  wooden counter; tin at right is ref 1
sound:    beans on metal, one breath | silent: music
end:      beans at rest, her hand leaves frame
limits:   no words on screen, label only as a blurred side-on shape
```

Layer 4, the grammar, makes clauses in this order: format and look,
subject and what holds, action with cause, camera start and end,
light, sound, end state, exclusions. Rules 4.1 to 4.6 are all that
decides the wording; the spec's values fill the clauses.

Layer 5, the Seedance dialect, supplies only this: `mode`
`omni_reference`; `start_image` or `image_references` with the role
of each stated in a reference map; times in blocks (0 to 4 s, 4 to
9 s, 9 to 15 s); `aspect_ratio` set in the field; `generate_audio`
on; `resolution` 1080p.

Layer 6: lint, then the real packshot is composited in the edit if
the label must be read [judgment]. A different product or a longer
film changes the spec; the grammar and dialect do not.

## Edits and extensions

- Edit: `video_edit` on one clip (billed by its length; `duration` and
  ratio ignored); describe only the change and what stays.
- Extend: `video_extension` with `extension_mode` forward or backward;
  open "Continue the clip in the same room" and repeat the three things
  that must survive.

## Faults seen and fixes

- Face drifts after a cut: open each beat on the reference, keep the
  face line, use fewer cuts.
- Screen or label content warps in a zoom: avoid readable screens;
  composite them.
- Morphing around a ring or a transition shape: make the transition a
  cut on a colour, not a morph.
- Clipping in clouds, hands, doors: one action a beat; slower action.
- Dust, steam or liquid looks synthetic: name its behaviour (drifts,
  settles) and keep it small.
- 4K promised from the page: test it; the API page says 1080p and the
  schema says 4k.

## Pick Seedance 2.0 or Flash or Ad Multiplier instead when

- 2.0 `std` at 4k for a clip of 15 s or less (prove it first).
- Flash only for a look test; never a client shot.
- Ad Multiplier Recreate for variants of an ad that is ours and cleared.

## Choosing

Pick the Seedance variant by the shot:

- A default film shot (text, image or reference): Seedance 2.5 with
  labelled blocks.
- A shot that 2.5 reads wrongly: 2.0, per the last section.
- A batch of ad variants: Ad Multiplier, only where the plan names
  it.
- A cheap look test: Flash.
- Edit or extend a clip: the edits section, not a regenerate.
- Near alternative: another family. Only when the shot's hardest demand
  is outside Seedance's rows (`higgsfield-cookbook-2.md`).

## Decision rule

Labelled blocks beat one paragraph. If the first attempt fails, change
one block, not the whole text.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Veo 3.1 preview models (veo-3.1-generate-preview and the fast and lite ones)
  were shut down on 22 October 2026 in the Gemini API; Google points to Gemini
  Omni Flash (gemini-omni-1.2-flash), 3 to 15 s with native audio [S16406].
- Kling 3.0 image to video: prompt shots as shot n, seconds, words; 1 to 6
  shots, each at least 1 s, summing to the total, 512 characters a shot; up to
  3 Elements written @name, no name inside another; first frame at least 300
  px, up to 50 MB, ratio 1:2.5 to 2.5:1; a last frame needs a first; 720p,
  1080p or 4k, 3 to 15 s, audio native or off [S16410].
- Runway lists 78 models by id, among them kling_4 (3 to 30 s, 720p or 1080p)
  and gemini_omni_flash_1.2 (360p to 4K) [S16409]; per-second credits include
  kling3.0_pro 12 (17 with audio), veo3.1 20 (40 with audio), seedance2_5 480p
  20 [S16408].
