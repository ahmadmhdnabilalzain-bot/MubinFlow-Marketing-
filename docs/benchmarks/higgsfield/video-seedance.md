# Higgsfield video models: Seedance family

Dated 2026-12-10. Facts are from the read-only model catalogue
(`models_get` schema, free) and the model pages; prices are the API list
price (`open.higgsfield.ai`) or the credits the page shows for default
settings. "Not published" means no public figure. Samples: see
`samples-seedance.md` and `samples-seedance-2.md`.

Superseded as routing: films are made with Muse Video 2 or Happy Wan only (not
Prime), no 4K anywhere and no generation upscaler. The "pick when" and "never
for" lines below are what the record found, not what we route to.

How to read an entry: Is for; Modes; Inputs; Price; Pick when; Never
for; Samples (n viewed, mean viewer mark, faults a clip).

## Seedance 2.5 (`seedance_2_5`)

- Is for: the platform's default film model: text or reference to
  video, multi-shot continuity, native sound, edit and extend.
- Modes: `t2v`, `omni_reference`, `video_edit` (billed by the source
  length), `video_extension` (backward or forward).
- Inputs: 4 to 30 s; 480p (always a draft), 720p (default), 1080p, 4k;
  bitrate standard or high; audio on by default; ratios auto, 21:9,
  16:9, 4:3, 1:1, 3:4, 9:16. In `omni_reference`: first and last frame,
  up to 30 images in all, 10 video and 10 audio references. A 480p draft
  can be finished within seven days at 1080p, or 4K if chosen.
- Price: API from USD 0.118 a second (the API page says up to 1080p;
  the catalogue and the model page show 4k: they disagree, test before
  promising 4K). The page shows 80 credits for 5 s, 16:9, 1080p, high
  bitrate, sound on.
- Pick when: the shot needs references with roles (a face, a product, a
  room), a start and end frame, sound in the same pass, or an edit or
  an extension of a clip. Clips of 10 to 30 s with one set of characters.
- Never for: a sequence over 30 s in one pass (Happy Wan does 45 s); a
  tight budget when a 720p draft is enough (use the draft first).
- Samples: 162 viewed, mean mark 5.5, 2.1 faults a clip; the largest
  sample set and the lowest mean: popular and uneven, not weak.

## Seedance 2.5 Flash (`seedance_2_5_flash`)

- Is for: fast drafts and edits. 480p or 720p only, same four modes,
  4 to 30 s, up to 10 image, 5 video and 5 audio references.
- Price: not published per second. Not used for client work: video is
  Muse Video 2 or Happy Wan only (`best-tools.md`).

## Seedance 2.5 Draft (page list) and Edit

- Draft is the 480p path of Seedance 2.5 (list: 480p, 4 to 30 s).
  Edit and Flash Edit (480p to 720p) change a clip you supply.
- Pick when: you want to see motion and framing before paying for
  1080p. Never for: delivery.

## Seedance 2.0 (`seedance_2_0`), Fast, Mini

- Is for: reference-driven video with consistent identity and
  multi-SKU product work; the older generation.
- Inputs: 4 to 15 s; mode `std` (480p to 4k, Plus plan or higher) or
  `fast` (480p, 720p); genre hint (auto, action, horror, comedy, noir,
  drama, epic); bitrate; audio; up to 9 images across references and
  frames, 3 video and 3 audio references (2 to 15 s each).
- Price: API from USD 0.080 a second (up to 4k on the API page).
- Mini (`seedance_2_0_mini`): 480p and 720p, same references. Fast and
  Mini are not for client shots. Fast is not available in the US.
- Pick when: a 4K clip of 15 s or less is needed and 2.5 at 4k is not
  proven. Never for: a clip over 15 s.
- Samples: 6 viewed, mean 5.5, 2.2 faults.

## Ad Multiplier (`ad_multiplier`, `ad_multiplier_v2`)

- Ad Multiplier runs Seedance 2.5 with the four modes, 480p to 1080p.
- Recreate (`ad_multiplier_v2`): takes one source ad of 4 to 30 s and up
  to 20 images (product, cast, wardrobe, place, logo, style); the
  backend reads the video and writes the prompt. Mode `recreate`
  re-renders the whole ad (charged for the source length) or `sections`
  re-renders a hook (4 to 15 s), a call to action (4 to 5 s) or both
  and stitches them in. Resolution 480p to 1080p.
- Pick when: one winning ad must become variants for another audience,
  language, product or cast (CC1 item 14). Never for: an ad whose
  source is not ours or not cleared.

## Property Studio video (`realtor_studio_video`, `_lite`)

- Made only inside the Property Studio flow; not a general model. The
  full one is Seedance 2.5's schema (to 4k); Lite is 1080p only, 4 to
  30 s, with a seed, and takes up to 10 image references.
- Pick when: a walkthrough or close-up clip of a property is made in
  the property flow. Never for: anything outside it.

## Which Seedance for which job

| Job | Use |
|---|---|
| Look test, framing | 2.5 at 480p draft, then finish |
| Reference film with a face and a product | 2.5 `omni_reference` |
| Edit one scene of a master | 2.5 `video_edit` |
| Longer, same scene | 2.5 `video_extension` |
| 4K clip up to 15 s | 2.0 `std` 4k, or 2.5 at 4k after a proof |
| Ad variants | Ad Multiplier Recreate |
