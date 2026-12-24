# Flux 3.1: how to write for it

Read 2026-12-24 from Black Forest Labs' own pages (the FLUX 3.1 Image
pages and the FLUX 3 Image prompting guides it points to) and fal's two
endpoint pages. Our words, not theirs. `official` = the maker's or fal's
page says it; `reported` = our own tests or practice. Fields and limits:
[picture-flux-3-1-road.md](picture-flux-3-1-road.md).

## Order and length

- Official: describe the finished picture: medium and look first, then
  subject and what it does, setting, light, framing and detail.
- Official: the order is a habit, not a rule; put first what matters.
- Official: write sentences that say who holds what, what stands behind
  what and where the light comes from; short phrases suit style, colour
  and light.
- Official: a short prompt works; write more only for what you want to
  control. Length is no aim: structure matters more.
- Official: every phrase names something visible in the frame; no praise
  words such as "masterpiece", "iconic" or "beautiful".
- Official: add the subject first, then setting, light and framing, then
  style, colour, effects and extras; skip what does not matter.
- Official: change one thing at a time and keep what worked.
- Official: there is no seed: judge more than one result before saying a
  change did not help.
- Official: fal's prompt expansion is off unless turned on, so write all
  that matters; the maker's own API expands a short prompt itself.

## Subject, people and setting

- Official: say the subject precisely (age, hair, clothes, what it does);
  vague subjects render less consistently.
- Official: with several subjects, say how they relate: who faces whom,
  who is in focus, who is where.
- Official: the pages give no rule of their own for skin; ask for what a
  camera would record, not for "realistic skin".

## Light, camera and framing

- Official: name the light source, its direction, quality and colour, and
  what it does to the surfaces; "soft window light from the left" says
  more than "good lighting".
- Official: name the shot (close-up, medium, wide, overhead, low angle),
  lens or f-number only when the look matters.
- Official: if a result pulls wider than wanted, put the subject and its
  framing first and move the surroundings later in the sentence.
- Official: name the camera or film stock and say what it does to the
  picture (grain, colour cast, soft focus) instead of "professional
  photo".

## Style, colour and effects

- Official: name the medium concretely (a film still, a watercolour, a
  flat poster) and describe its visible traits; say it early.
- Official: give a palette in words; in an edit, give a hex code tied to
  one named object, then check the result.
- Official: one or two effects (grain, bokeh, motion blur); more loses
  focus.
- Official: one realism cue at most; detail comes from concrete things.
- Official: when a style is hard to word, send a picture of it and say it
  supplies the style.

## Say what is there

- Official: there is no negative prompt field. Say the scene you want: an
  empty promenade, not "no crowds"; put the replacement early and give it
  material, colour and a place in the scene.
- Official: in an edit, removing something is an instruction ("remove the
  cat from the sofa").

## Text in pictures

- Official: quote the exact words with their capitals and punctuation,
  say where they go and describe the type (weight, case, colour,
  character). Mark a line break inside the quote.
- Official: one text block for one box when placement matters; long text
  splits into blocks; proofread every string.
- Official: the pages show Japanese quoted directly; they say nothing of
  Arabic.

## References

- Official: up to 10 pictures, named by position: "image 1", "image 2".
- Official: say what each supplies (subject, product, setting, style) and
  how the pieces relate, with places and contacts.
- Official: use the same words each time you name a picture; put the base
  picture first, for it sets the shape when the ratio is auto.
- Official: for a product, say its shape, colour and label stay and which
  way the label faces.

## Edits

- Official: name the target so only one thing matches, say what it is now
  and what it becomes, and name what must stay.
- Official: several changes: name the picture and the operation, each
  change with its place, then list what stays, element by element.
- Official: for a change in one place use boxes (see the road file); for
  a text edit, quote the new words and say their placement and style.
- Official: when removing a thing, name what it leaves behind, such as its
  shadow, so it goes too.

## Layouts

- Official: caption first (medium, setting, light, how subjects relate),
  with each box's `<label>` beside the thing it names; also say the place
  in words.
- Official: a box description is appearance only: material, colour, pose,
  expression, visible details; a text box quotes its words.
- Official: fix the aspect ratio before placing boxes; match each box to
  the thing's size; overlap boxes where things overlap; one box for a
  distant crowd. A box guides, it does not clip.
- Official: do not make a new thing's box tiny, or it may not appear.
- Official: state each addition or removal in the words and in the boxes,
  and keep the two agreeing.

## Judging

- Reported: fail a picture whose quoted words are wrong, whose kept
  things moved, or whose reference subject changed.
