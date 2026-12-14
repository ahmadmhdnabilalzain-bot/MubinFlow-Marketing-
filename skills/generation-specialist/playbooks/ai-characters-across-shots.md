# Playbook: AI characters held across shots

Verified: 2026-12-10 (film study added)

## Trigger

Any person appears in a film, a picture set or a creator-style piece.
Every person the agency makes is an AI character; the client has
accepted this (LEDGER 4cq). The job is to make the same character return
in every shot, version and language.

## Inputs

`creative-brief`, `production-plan`, the casting line (age band, build,
dress, setting), the Emirates frame
([dress and settings](../frameworks/emirates-dress-settings.md)),
`compliance` guidance, [people and consent](people-and-consent.md).

## Choosing

- Character sheet, three-view anchor and stress test: every person in a
  film or set; the sheet's descriptor goes in whole, never reworded.
- Trained identity: a character in many scenes (see [mascot across
  clips](mascot-held-across-clips.md)).
- Change the shot: a view that fails the six markers; do not repair the
  face by prompt.
Near alternative: a real actor with consent; fits a face that must be a
specific person, and brings the consent rows.

## Steps

1. Write the character sheet once, before any shot: a name, an id, age
   band, build, face anchors (six measurable markers: face shape, brow,
   eye set, nose, mouth, hair line or head covering), skin tone on a
   named scale, dress and its colours, hands (nails, rings, scars), and
   what the character never does. Done when the sheet fits one page and
   has an id.
2. Make the anchor first: a neutral front, a three-quarter and a profile
   from one model, one seed range, no dress change. Done when the three
   agree on all six markers. This is the `references` row for every shot
   ([references](references-and-consistency.md),
   [reference roles](../frameworks/reference-roles.md)).
3. Put the anchor ids on every shot row; give the character's name and
   the sheet's descriptor in the prompt, whole and unshortened, never
   a new description each time. Done when no shot row re-describes
   the face in other words.
4a. Stress test before the first scene is queued: angles (front,
   three-quarter, profile), shot sizes (wide, medium, close), each
   scene's light, and a two-shot with each co-star. Done when each
   frame passes the six markers, and the Creative Director has signed
   it. Where a view fails, change the shot (step 9).
4. Hold light and lens across a scene: a face changes with the lens and
   the light; a different lens, hour or colour of light reads as a
   different person. Done when each shot of a scene states the same
   hour and a lens in the same family.
5. Test drift on every accepted shot at the first, middle and last
   frame against the anchor: the six markers, the hands (count and
   shape), the dress and its colour. Done when the check is written in
   the accept row. A drifted shot is regenerated from the anchor, not
   patched.
   The rule for the opening of every shot: open on the accepted
   still of that scene (the anchor), never on the last frame of the
   shot before. The pose is carried across in words: write the last
   pose of one shot as the opening pose of the next. The last frame
   is used only when the plan chooses the chain (see
   [make a full film](make-a-full-film.md)). Reason: a last frame
   holds the previous clip's drift and each hand-over adds more; the
   anchor resets the face every time [judgment].
6. A speaking character: one voice id for the whole film, one sheet id;
   the Arabic and English versions use the same face and the same
   voice family. See [speech to camera](speech-to-camera.md).
7. Never use a real person's face as a reference unless the consent rows
   hold; never make a look-alike of a public figure; never present an AI
   character as a real customer, a patient or an employee. Done when
   the label is recorded for compliance review.
8. Give the `colourist` the skin tone value and the sheet id so skin
   is held across shots; give the `film-editor` the list of shots by
   character so the cut can be checked for continuity.
9. When a character cannot be held in a shot (a crowd, a profile at
   distance), change the shot: back of head, hands, a silhouette at
   distance, a different size. Do not ship a face you cannot hold.

## Film-length practice (a character in many shots)

Source: `docs/research/ai-film-1.md`. For the whole film route see
[make a full film](make-a-full-film.md).

1. Sheet and turnaround: add a back view and a full-body picture to the
   three anchors, all on a plain ground in one light; a two-character
   scene gets one sheet each, named in the prompt, never both faces on
   one picture. Done when each sheet reads alone.
2. Trained identity for any character in more than one scene:
   - Higgsfield Soul ID: the maker page allows 1 to 100 pictures and
     advises no count; we use 10 to 30 [judgment]; "5 to 20" and "20
     to 80" are not found (S34, 2026-12-10; see
     `skills/higgsfield/soul-models.md`). 960 px or
     more, varied angle, light and expression, no
     sunglasses or masks, one person only; saved as an Element so the
     id is typed, not uploaded, with each shot (our connector:
     `soul_train_wizard`, `elements_create`, `elements_assign`).
   - Character LoRA on RunPod: when a model on the route cannot take
     an Element or a cost point favours it. Face-rich clips with varied
     expression, one person throughout, no tiny or blurred faces;
     the dataset matters more than rank or steps; identity first,
     outfit later. Train I2V where drift under motion is the fault.
   Done when the id is on the sheet and the first delivery pictures
   agree on the six markers; a miss is a named cause and a lesson. Training
   needs consent rows if the face is real,
   and it is a paid step the plan declares.
3. Which holds better: a reference picture anchors one angle in one
   light and weakens as the scene changes; a trained identity holds
   across angle and light, and neither replaces the start still. Test
   by drift, not by the maker's claim.
4. Shots start from the approved still of that scene; text-only
   shots of a character are not allowed past the first test.
5. Drift at every cut, not only at the end: first, middle and last
   frame of each shot, and the first frame of the next. A drifted shot
   goes back to the still; a swap of the face from reference pictures
   is allowed on a finished clip only if the rest of the shot is
   accepted.
6. A character that returns after many shots or a long gap: compare
   it with its first accepted appearance, not with the previous shot.
7. Two characters in one shot: one sheet and one name each; watch
   blending (one average face), swapping (dress), duplication
   (a sheet copied as two people) and scale drift; split the shot if
   one appears.

## Decision points

- The client asks for "real talent" or "no generated people": the
  decision is made: AI characters, held across shots. Say so, with the
  sheet, and ask for nothing else.
- A character must appear in a second film: the sheet and anchor are
  reused; a new face is a new character with a new id.
- A model update changes the face: re-test the anchor before the next
  shot; do not mix versions in one film.

## Output

A character sheet block in the `generation-plan`, and anchor ids and
drift accept rows on every shot with a person.

## Failure modes

- Describing the person in words in each shot: the model averages them.
- A new lens, hour or colour of light mid-scene.
- A hand with six fingers kept because the face is good.
- A character used as a "customer" quote.
- A fallback line that swaps a real place for a generated plate.

## Effort

An hour to build the sheet and anchor; ten minutes a shot after.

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
