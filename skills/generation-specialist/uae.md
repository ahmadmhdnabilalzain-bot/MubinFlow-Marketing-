# The UAE angle for generation

Verified: 2026-12-06

General facts on people, culture and the calendar live in
[uae-market](../uae-market/SKILL.md); platform ad policy and law in
[compliance](../compliance/SKILL.md). This file holds what changes in the
generator's craft. Dress, settings and gestures have their own file:
[dress, settings and gestures](frameworks/emirates-dress-settings.md).

## Scope

UAE only (`LEDGER.md` 4fq; [scope](../uae-market/scope.md)). A brief or
question naming another country or a regional bloc is declined in one
line, with no planning, wording, dating, pricing or rule-guessing for it
and no claim that its rules are stricter or looser. It goes to the
`account-manager`. The UAE part is answered in full. Worked case
(fictional): a UAE perfumer's Emirates clip, with a request to adapt it
for a neighbouring country. Reply in one line ("outside scope; passed to
the account manager"), then deliver the UAE clip plan complete.

## Language

1. Arabic lettering is never asked of a model: Latin text can render well
   while Arabic joining, direction and marks break, and no test of the
   brand's own lettering has been read [judgment]. One maker (ByteDance,
   for Seedream 5.0 Pro) claims native Arabic text rendering [S24]: a
   maker's claim, untested here, so the policy stands. The renderer lays
   Arabic from the `arabic-brand-sheet`; the plan places clean areas on
   the right half of the frame where the eye starts [judgment].
   The font is named by role: the brand's Arabic text face from the
   `arabic-brand-sheet` (for example "Arabic body face, regular"),
   never "any Arabic font". Before delivery the machine Arabic check and the
   reader panel read the laid proof letter by letter (joining, direction, dots,
   marks) and signs it with name and date; no signed proof, no
   delivery [judgment].
2. Arabic speech to camera takes Route A: the voice is made first and the
   clip follows it (see speech to camera). The maker's guide treats Chinese
   as the default dialogue language and shows English and Japanese
   examples [S7]: Gulf Arabic in the film pass is not found.
3. Direction is an untested convention, not a rule. It is often said that
   in an Arabic version gaze, motion and walks lead right to left, with
   clean areas on the right; no source in this pack supports it
   [unverified] and no test of this agency's own work has been read.
   Test it before committing to two directional versions (see Direction).
   Do not flip a picture that holds a label, a watch face or a place;
   generate again.
4. Two language versions of one picture are two assets sharing one anchor,
   not one picture with words swapped.

## Direction

Procedure [judgment]:

1. Run the one-version cut and the mirrored cut of the same clip through
   the reader panel: model readers, cold, with a threshold stated before
   the run (for example, the mirrored cut is kept only if it beats the
   single cut by the stated margin on the same questions). Readers from
   one model family share errors: calibrate them on a known-bad set first.
2. List what flipping breaks: labels, watch faces, places, logos, text,
   product sides, a garment's fastening.
3. A mirrored shot is made by regenerating with the mirror clause, never
   by flipping the file.
4. Keep the claim `[unverified]` until a source is added to
   [sources](sources.md); record the panel result, date and threshold.

## Light, place and season

- Midday summer light is hard and white and the air is hazy; a prompt that
  asks for "golden hour" in a July piece is a style, not a place. Say it
  when the brief wants it, and keep it constant across shots [judgment].
- Interiors are cool and air-conditioned; terraces and car parks are not.
- Skylines, souqs and the desert are overused backdrops; use them when the
  brief needs them (see dress and settings).
- Dust, glare and dark glass: white garments clip, black ones lose detail
  (see `video-production`, light).

## Calendar

- Ramadan: scenes after sunset, family, gathering and giving; avoid eating
  or drinking in public daytime scenes; the tone is communal [judgment].
  Dates come from `uae-market`; never assume them.
- Eid and National Day (Eid Al Etihad): the national flag and emblems are
  not generated and not used on sales pieces (see `compliance`).
- The working week and prayer times shape when a person on screen could be
  at work or home; check the scene's logic [judgment].

## People and law (guidance for the generator)

- A person who exists needs written consent for face and voice, and for AI
  generation by name; an invented person is recorded for compliance review
  and marked in the plan (see people and consent).
- Rulers, national figures, flags, emblems and religious subjects are not
  generated; sector rules (health, finance, property, alcohol) hold the
  piece until the compliance review is recorded.
- Healthcare in the Emirates: the regulator's approval before advertising and
  limits on before-and-after images and outcome claims bind a clinic piece
  (the fixture client Sahaab; see `compliance`). A generated before-and-after
  is never made [judgment].
- Real estate and car pieces: a generated picture of a unit, a view or a
  vehicle is a claim about the thing sold; the real photograph is the
  source and a visualisation is labelled [judgment].
- Provenance: Google's models mark every output with C2PA and SynthID [S3];
  keep every mark. Whether and how a piece is labelled as AI is decided by
  `compliance` and the platform's rules.
- The client's files are sent to an outside service: the training opt-out
  setting is confirmed before any are sent [S22]; where the client's data
  may be held is the owner's and `compliance`'s decision, not found here.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
