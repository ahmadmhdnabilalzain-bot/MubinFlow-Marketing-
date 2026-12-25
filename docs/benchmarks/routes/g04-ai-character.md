# G04. One AI character that holds across shots

Note (2026-12-24): dated study. Film is now made only with Muse Video 2 or
Happy Wan, and pictures only with Nano Banana 3, Flux 3.1 or Muse Image 2
through fal; other models named here are not used.

Dated 2026-12-10. Free reads only; nothing was generated.
The person is an invented AI character, never a named real person
(LEDGER 4cq).

## Route

- Tool and model: Soul 2.0 (new photoreal person from text) or the
  `/character-sheet` flow for the sheet; Seedream 5.5 for sheet
  edits; Seedance 2.5 `omni_reference` with the sheet as
  `start_image` or reference; Genjutsu when one move must be copied.
  A trained Soul ID for a character used across many posts.
- Settings: sheet of 6 stills at 2K; shots of 8 s, 720p, 9:16.
  Use the same model, tier and seed policy for the whole set.
- Inputs from the client: tone words, outfit and brand colours,
  places. No real face is needed or used.
- Steps:
  1. Make the sheet once; reviewer approves face, hands, outfit.
  2. Each shot starts from the sheet and keeps one subject, small
     moves, one outfit.
  3. Reviewer samples frames at 1 fps: face match, five fingers,
     outfit unchanged. A failed shot is regenerated, not patched.
  4. Chains longer than three shots: cut away or restart each shot
     from the sheet instead of extending a clip.

## Evidence

- Catalogue read: Seedance 2.5 takes up to 30 image references and
  has an identity tag; Soul 2.0 lists character generation and Soul
  ID; Genjutsu transfers motion to reference subjects (Higgsfield
  model list, 2026-12-10).
- Our pack: reference sets and Soul ID method in
  `skills/higgsfield/references-and-consistency.md`.
- No dated public sample holding one face over many shots at client
  quality was reviewed here.

## Viewed samples

Viewed 2026-12-10 through the Gemini relay (flash model, low resolution); the
viewer did not show upload dates.

- Link:
  https://www.youtube.com/watch?v=zEtv1hx7nn4
  What it shows: 14 min third-party tutorial: Seedance 2.0 with iClone 3D guides
  and reference images for multi-shot consistency.
  Meets the bar: Not shown. It explains method and says faces and voice hold
  across camera switches, but I did not score drift, hands or outfit, so it does
  not prove the bar.

## Verdict: No route yet

What would close it, or the limit: A viewed sample of one AI face, hands and
outfit over three shots. BytePlus says reference images with real human faces
are refused; faces made by Seedance or Seedream within 30 days, or preset
digital characters, are accepted. Whether a Soul-made face passes is unproven.

## Cost per piece (2026-12-10)

- Sheet: 6 stills, USD 0.05 each at 2K, about USD 0.30.
- Shot: Seedance 2.5, 8 s, 720p: 56 credits, USD 2.74 (quoted).
  Three shots with two attempts each: about USD 16.5.
