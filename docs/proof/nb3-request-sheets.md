# Nano Banana 3: request sheets from the real builder

Run: 2026-12-21. Built by `packages/media-gen` `buildPrompt`. No
generation was made; no call was paid for. Stand-in client.

## B1: Product still with an Arabic and an English line

As the client asked (words in the picture):
```text
refused: words-in-picture
  - words-in-picture: no model is asked for words in a picture: leave a clean
  zone and the renderer lays the words on
```

Route taken:
```text
request_text:
  image 1 defines the appearance of the tin's shape, lid, finish and printed
  label. Ignore the background and the pose from it. Create a product
  photograph for a vertical advertisement from the references: the tin in
  image 1, centred in the lower half, a pale limestone counter, morning window
  light from the left. Framed as a three-quarter view at counter height, 85 mm
  lens. Lit by a large soft window from the left, shadow falling right. The
  top third is plain warm cream and empty. Keep unchanged: the tin's shape,
  lid, finish and label. Matte ceramic glaze, soft contact shadow. Natural
  photographic detail on clean, unmarked surfaces.
fields: aspect_ratio=4:5
model: Nano Banana 3 through fal; resolution 2K; thinking medium
warnings: none
```

Why: words are laid by the renderer in the clean zone (4qg); the tin keeps its
real print from the reference.

## B2: Lifestyle photo with a person

Route taken:
```text
request_text:
  Create a lifestyle photograph for a vertical post: a woman in a plain long
  linen shirt and trousers seated at a cafe table, one hand around a cup, in
  profile, a bright cafe corner with a plain wall behind. Framed as a 50 mm
  eye-level view with shallow depth of field. Lit by the window on the left
  alone, with no overhead lights. The right third is plain soft sand and
  empty. Visible skin pores, fine lines, natural fabric weave, light falling
  softly on skin, hair and eyes. Natural photographic detail on clean,
  unmarked surfaces.
fields: aspect_ratio=4:5
model: Nano Banana 3 through fal; resolution 2K; thinking medium
warnings: none
```

Why: texture words and one named light source; no likeness; hands held small
and still.

## B3: Edit of a client's photo

Route taken:
```text
request_text:
  image 1 defines the appearance of the tin's shape, lid, finish and printed
  label. Ignore the background and the pose from it. Create an edit of the
  client's photograph from the references: the tin in image 1 on the same
  counter, a pale limestone counter, morning window light from the left.
  Framed as a three-quarter view at counter height, 85 mm lens. Lit by a large
  soft window from the left, shadow falling right. Change only: the wall
  behind the tin becomes warm cream (#F4EBD9). Keep everything else unchanged.
  Keep unchanged: the tin's shape, lid, finish and label; the counter; the
  light and the shadow; the camera angle. Natural photographic detail on
  clean, unmarked surfaces.
fields: aspect_ratio=1:1
model: Nano Banana 3 through fal; resolution 2K; thinking medium
warnings: none
```

Why: one change, then what stays; one hop from the master; a mask when the
pixels around must stay (still-requests.md).

## Required elements: a request missing one is flagged

Missing aspect:
```text
refused: aspect
  - aspect: the aspect ratio is a field and is missing or not a ratio such as
  4:5, 9:16 or auto
```

Missing light:
```text
refused: light
  - light: say where the light comes from: its direction and its source
```

Missing reference role:
```text
refused: ref-role
  - ref-role: reference 1 has no role: say what to take from it and what not
  to copy
```

