# A film is prepared before any request is written

Verified: 2026-12-23

For every film and every picture of a person. A film is never made from
a prompt alone: the parts below are settled and on file first, and no
paid film request is sent until they are. The bar is a viewer who does
not know it was generated. Models: films Muse Video 2 by default, or
Happy Wan; pictures Nano Banana 3, Flux 3.1 or Muse Image 2. No 4K.

Lines are marked `official` (the model's maker) or `reported` (a film
maker's practice, a claim until a run of ours shows it). Our own words.

## Story, look, storyboard

1. Story settled first: a scene list, one line and one place each,
   agreed before anything is made. A later change throws away finished
   shots. reported [S21119]
2. The look written once. Study reference films for rules, not moods:
   where the light comes from, where the camera stands, what the lens
   does to a face. reported [S21116]
3. Four short blocks head every shot under the same four headings:
   light (only sources named in the place), colour (the two that meet
   there), lens and camera, film texture. Only light and colour change
   with the place. A light with no named source reads flat. reported
   [S21116]
4. Storyboard: a cheap frame per beat saying who, how large and where
   the camera is. For framing and staging only, never the first frame.
   reported [S21117]

## Cast, clothes, places, props

5. Cast: several candidates per role, chosen for the brand and the role,
   never by lot. reported [S21114]
6. Cast sheet: large close face at three-quarter, full front and full
   back, plain grey, even light, plus the expressions the part needs.
   Multi-angle sheets and expression close-ups: official [S17835].
   Real skin and some asymmetry. A fault on the sheet (a blown patch,
   glowing teeth) returns in every shot: mend it there. reported
7. Clothes designed for the scene and set against the room, so the
   person does not vanish into it. No thin stripes. reported [S21115]
8. Places: an empty wide picture at three-quarter angle with real light
   and small lens faults, one family of light across a film. reported
9. Props and product: their own picture, several angles, and how each is
   used (a cap that flips, not screws). Before and after versions when
   it changes. Screen text is laid on afterwards. reported [S21118]
10. A small test: cast and place together in one short take before the
    whole film. Judge the face, the light and the acting. reported
   [S21116]

## The shot request

11. Name each picture and its job; number the shots with seconds; one
    action and one camera move each; say where eyes look, where each
    held object is and the sound of the place; no music. Naming held
    props and picture jobs: official [S17835]. The rest: reported
12. Acting: why the person feels it, how they hide it, the moment it
    slips, and what the hands are busy with. "Sad" alone gives a mask.
    reported [S21116]
13. Light on faces: film from the shadow side, so the cheek nearest the
    camera is the darker one. No soft beauty light. reported [S21116]
14. Camera: the operator walks and the lens does not zoom; a slight
    drift reads held, a locked smooth frame reads made. A hard move gets
    a simple moving 3D preview as its reference, not more words. reported
   [S21118]
15. Attention budget: break a crowded take into pieces. A close detail
    shot gets one job; its texture carries the wide shots. reported
   [S21117]

## Takes and edit

16. Three takes for each scene; use the best seconds of each. One fault:
    a five-second test of that fault only, then put the mend back. A good
    frame of a place becomes its next reference. reported [S21116]
17. Cut hard, seconds not whole takes; order by story; cut scenes
    against each other; places between scenes for air. Then one colour
    finish, very light grain, music and sound effects. reported [S21117]
18. Check product detail by pausing on every close shot. reported

## Which film model makes a shot

No model is fixed to a kind of shot (the owner, 23 December 2026). Muse
Video 2 is the default only where a person's realism is not in question.
Each shot's model is written with its reason, from the kept results of
side-by-side comparisons (`org/film-model-results.json`) that match the
shot. One entry is a hint, not proof. Where the record does not settle
it, the one small test runs on both models with the same request and
references, and the result goes into the record.

Hints from one clip (a samurai close-up, the same prompt on both), not a
general finding: the owner judged Happy Wan's face the more real there;
in wider shots Muse's face kept more detail and Happy Wan's went soft.
reported

What made that face real, and what a shot request and its check look
for: visible pores, uneven skin colour, bags under the eyes, forehead
creases, sweat or damp only where the scene explains it, and dull uneven
light that matches the weather. What gives a face away: even clean skin,
a tidy beard, flattering front light, a face too perfect. Sweat can be
overdone. reported

Two models in one film: the same reference sheets go to both, one grade
goes over all shots, and the person is compared across the two models
before the edit.

## Where makers disagree

- Cast sheet on plain grey against a sheet shot outdoors (skin reads
  less made). Try the grey sheet first; try outdoors only if skin reads
  made.
- A made first frame against references only (a weak first frame spreads
  its faults). Try references only first.

## The prepared list

A film order carries `prepared`, filed beside the piece. A missing part
is refused by name and nothing paid is sent. Parts and what each holds:

- `story`: scenes, each `{line, place}`.
- `look`: `{light, colour, lens, texture}`.
- `storyboard`: a frame per beat, `{beat, who, size, camera}`.
- `cast`: each `{role, sheet}`, the sheet a picture file on file.
- `clothes`: each `{who, wear}`.
- `places`: each `{name, picture}`.
- `props`: each `{name, use, pictures}`, the product among them.
- `shotList`: one `{shot, action, camera, framing, person, model,
  reason}` for each shot.
- `testTake`: the short take, filed by the flow and never by the writer,
  with its verdict.

The test take is asked once, at most 5 seconds, inside the order's cap,
when every other part is on file and the script is approved; a second
only after the first one's verdict is on file. Every other paid shot
waits for a passing take. [judgment]

A film with no people writes `{"none": "why"}` for `cast` and `clothes`;
one with no product writes it for `props`. It is never left out.
