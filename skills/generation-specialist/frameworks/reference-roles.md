# Reference roles

Verified: 2026-12-06

Use before attaching any reference to a request. A reference without a role
leaves the model to guess what to take from it, and it takes the background,
the person and the pose with the thing you wanted [judgment].

## The rule

Every reference has: a number, a role, what to use, and what not to use.
The roles are the only ones the models hold: the thing's appearance
(face, hairstyle, clothing, structure, material, colour), a place's layout
and light, a style or palette, a motion or pacing, a voice or sound, a first
or last frame, a source to edit [judgment][S3]. Write the mapping in the
prompt: labels inside the images are not enough [judgment].

## Picture models

- Nano Banana 3: reference images + relationship instruction + new
  scenario: "image 1 is the product; image 2 is the palette; place the
  product in a room in the style of image 2". Identify each input by
  number and purpose. Up to 14 images; a split of 4 characters and 10
  objects is from an older page and unconfirmed [S3].
  Several product angles beat one perfect packshot; keep a style board as a
  constant input across a campaign [judgment].

## Film (Muse Video 2.0, Happy Wan)

- Template: "@Image 1 defines <subject>'s appearance and clothing. Do not use
  the background. @Video 1 defines the pacing of the pour. Do not use the
  person. @Audio 1 defines the voice." [judgment].
- Views of one object go in separate images, each named as a view of the
  same object, and the prompt says there is only one such object [judgment].
- Limits: Muse Video 2.0 takes up to 20 pictures, 5 videos and 5 audio
  files; Happy Wan 50, 10 and 10 [S31]. The recommended range for stability: 1
  to 8 distinct
  subjects across images, 1 to 5 subject videos of 5 to 10 seconds, and
  only the audio that is relevant [judgment]. Above it, stability falls
  [judgment].
- A reference video that already holds the motion: say only which
  attributes to inherit; repeating the motion may conflict with it [judgment].
- Files are public HTTPS addresses; the host makes a short-lived address
  for a stored client file; the agent never uploads a client's file
  itself [judgment]. Content types: JPEG, PNG, WebP, GIF; WAV; MP4 [judgment].

## Which reference for which promise

- "The real tin, kept true": 2 to 4 pictures of it from different sides,
  evenly lit, on a plain ground, at least 1,500 px on the long side
  [judgment]; the label's legibility depends on this.
- "The same woman in all three shots": one still, accepted, of her face
  and dress from the front, plus one three-quarter; used as the first
  frame of every shot or as reference in every request [judgment].
  Identity is held by an anchor asset, never a number [judgment].
- "The brand's look": a style board of 3 to 6 accepted pictures; role:
  palette, light and texture only; name what not to copy (the subjects)
  [judgment].
- "This room": a photograph of the real room; role: layout, materials,
  light direction; say not to use people in it [judgment].
- "This motion": a short reference clip of the movement; role: pace and
  path; not the person or the room [judgment].

## Mistakes

- A collage of views in one image: separate images are more stable [judgment].
- Loading all references into every scene: select by scene [judgment].
- A reference that holds a person with no consent on file: never (see
  [people and consent](../playbooks/people-and-consent.md)).
- A reference of low resolution or with text overlays: the faults carry
  into the output [judgment].
- Changing the reference between shots of one piece: continuity breaks.
  Freeze the set when the first asset is accepted [judgment].

## Choosing

Pick the role by what the brief must keep:

- The thing's look (a bottle, a face, a garment): an appearance
  reference, cropped to the thing, with a "not the background" line.
- A place's layout and light: a place reference; no person in it.
- A palette or mood: a style reference, never a product reference.
- Motion or pacing: a motion reference; take the movement, not the
  subject.
- A first or last frame: a frame reference; the model must start or
  end exactly there.
- Near alternative: one reference for everything. It brings the
  background and the pose with the thing.

## Decision rule

One reference, one role. If you cannot say what to take and what not
to take, do not attach it.
