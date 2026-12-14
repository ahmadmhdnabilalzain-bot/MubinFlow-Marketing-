# HDR reference levels

Verified: 2026-12-14 against ITU-R BT.2408-9 (03/2026) [S35800] and
BT.2100-3 (02/2025) [S35801]; HLG surround step [S38903].

Read before you set diffuse white, skin, a title or a lower third in
HDR, convert between 100 and 203 cd/m2, or write a MaxFALL value.
Why HDR at all is `deliver-hdr-or-not.md`; the wide-gamut rules are
`hdr-and-wide-gamut.md`; flash limits are
`photosensitivity-flash-tests.md`.

## Current editions (name them in the pass)

- ITU-R BT.2408-9, 03/2026 (edition 8 was 11/2024) [S35800].
- ITU-R BT.2100-3, 02/2025 [S35801].
- ITU-R BT.1702-3, 11/2023 [S35802].
- ITU-T H.274 (V4), 01/2026, and H.265 (V11), 01/2026 [S35806][S35807].
- A pass that cites "BT.2408" without the edition is not a hand-off.

## Reference levels (BT.2408-9 Table 1)

Percentages are of the signal, 0 to 1. Luminance is for a PQ
reference display or a 1 000 cd/m2 HLG display [S35800].

| Object | cd/m2 | PQ | HLG |
|---|---|---|---|
| Grey card (18 per cent) | 26 | 38 | 38 |
| Greyscale chart max (83 per cent) | 162 | 56 | 71 |
| Greyscale chart max (90 per cent) | 179 | 57 | 73 |
| Reference White, diffuse and Graphics White (100%) | 203 | 58 | 75 |

- The report says the grey card level can differ a lot once camera
  painting or a grade is applied; white is the reference to hold.
- HDR Reference White is not tied to SDR peak white [S35800].
- A marker at 75 per cent HLG or 58 per cent PQ on the waveform marks
  the level and leaves headroom for specular highlights [S35800].
- For HLG the nominal luminance changes with the display's peak; the
  signal levels do not [S35800].

## Common objects (Table 2)

Indicative ranges, content at HDR Reference White. Skin types are
Fitzpatrick classes, used only to name who was sampled.

| Object | cd/m2 | PQ | HLG |
|---|---|---|---|
| Skin type 1 to 2, light | 65 to 110 | 45 to 55 | 55 to 65 |
| Skin type 3 to 4, medium | 40 to 85 | 40 to 50 | 45 to 60 |
| Skin type 5 to 6, dark | 10 to 40 | 30 to 40 | 25 to 45 |
| Grass | 30 to 65 | 40 to 45 | 40 to 55 |

- Data for types 1, 5 and 6 is thin, so the ranges for them are less
  certain [S35800]. Say so beside a reading on those skins.
- Skin is not tied to the SDR line: the report finds no need to hold
  HDR skin to SDR levels, because HDR has the range [S35800].
- Name each person's shade in the grade-pass (`skin-tone-range.md`),
  then read the face against the row nearest that shade.
- A dark indoor scene may sit lower and an outdoor one higher. A large
  move away from the 203 white level can lose detail in a static
  HDR-to-SDR down-map: check skin and text in the derived SDR
  [S35800].

## HLG surround: the gamma step (BT.2408-9 section 3.2, Table 5)

Set the display system gamma for the nominal peak first (the formula
in "HLG system gamma" below), then add a step for the room. Typical
gamma adjustment by environment [S38903]:

| Environment | Lux | Screen surround cd/m2 | Gamma step |
|---|---|---|---|
| Office, sunny day | 130 | 25 | -0.05 |
| Office, cloudy day | 75 | 15 | -0.04 |
| Edit suite | 50 | 10 | -0.02 |
| Grading suite | 25 | 5 | 0.00 |
| Production gallery, dark grading suite | 3 | 0.5 | +0.08 |

- A step of 0.03 is just visible to an expert side by side, so no
  step is needed in most critical rooms [S38903].
- Use a step for a bright room (news) or a very dark grade room
  [S38903]. Lux is measured square to the screen; the luminance
  assumes a surround of about 60 per cent reflectance [S38903].
- Black is set after gamma: lift control and the BT.814 PLUGE, until
  the negative stripes vanish and the positive ones stay [S38903].
- Nominal peak need not equal the monitor peak; 1 000 cd/m2 works
  well in typical production rooms [S38903].
- Pass rule: write system gamma, the step and the room as one line,
  for example "HLG LW 1 000, gamma 1.20, step 0.00, grading suite".
  Worked case: a grading suite at LW 1 000 reads 1.20 with step
  0.00. A sunny-day office reads 1.20 - 0.05 = 1.15: good for a
  note on a client's screen, never for sign-off.

## Graphics white in display light

Graphics White is the level of a flat white graphic element with no
highlights. It equals HDR Reference White: 203 cd/m2, 75 per cent HLG,
58 per cent PQ [S35800]. A title, a price card or a logo plate set to
the master's peak (1 000 cd/m2) glares. Set it at the white level
above and judge it on the HDR display, not on the SDR one.

## 100 to 203 cd/m2 conversion

1. SDR into PQ: apply BT.1886, scale by 2.03 in linear light, apply
   the PQ inverse EOTF. 100 per cent SDR lands at 58 per cent PQ, 203
   cd/m2. Linear scaling mimics a consumer display in a home-cinema
   mode but does not keep the 100 cd/m2 look to the eye [S35800].
2. SDR into HLG, keeping the look: scale the same way and add an OOTF
   gamma adjustment of 1.15 to 1.16 (BBC and ARIB tests) so shadows,
   midtones and skin hold [S35800]. The adjustment raises contrast
   with super-whites in the source.
3. HLG shortcut: set the HLG inverse EOTF to LW 392 cd/m2 and 100 per
   cent SDR (100 cd/m2) lands at 75 per cent HLG with no scale step;
   the gamma it needs is about 1.03 [S35800]. Ran here: 1.2 + 0.42
   log10(0.392) is 1.029; the extended formula below gives 1.041, so
   write the value you used.
4. Back, 203 to 100 cd/m2 SDR: remove the 203 rendering intent and
   apply the 100 one; an optional gamma of 1/1.08 keeps detail near
   black (it held a 0.02 cd/m2 level) [S35800].
5. Round-trip rule: a clip that crosses 100 to 203 and back is
   converted once each way, by one method, written in the pass.

Worked case: a 100 cd/m2 SDR title card (white 100 per cent) goes into
a 1 000 cd/m2 HLG master. Direct map: white lands at 75 per cent, 203
cd/m2 (gain 0.203 in display light, from 0.265^1.2 [S35800]). Done
when a scope reading of the card's white shows 75 per cent HLG, in
per cent of the signal range (not a raw code).

## HLG system gamma

The display adds system gamma 1.2 at 1 000 cd/m2 [S35801].

- Peak 400 to 2 000 cd/m2: gamma = 1.2 + 0.42 log10(LW / 1 000), to
  three significant digits [S35801].
- Outside that range: gamma = 1.2 x 1.111 ^ log2(LW / 1 000) [S35801].
- Ran here: LW 100 gives 0.846; 203 gives 0.942; 400 gives 1.033; 600
  gives 1.107; 1 000 gives 1.200; 2 000 gives 1.326 (1.333 by the
  extended form); 4 000 gives 1.481 (extended; the first formula's
  1.453 is outside its range).
- A brighter surround may take a lower gamma [S35801].
- Do not clip E' below 0 or above 1 during production; sub-blacks
  carry the PLUGE black set-up [S35801].
- HLG may use values above 1.0: a graded PQ master can move to HLG
  without clipping, and peak white on the reference display rises from
  1 000 to 1 811 cd/m2 [S35800].

## MaxFALL over the active image

MaxFALL is `max_pic_average_light_level` in the content light level
SEI: the upper bound of the maximum average light level over any
single picture, in cd/m2, each sample taken as the maximum of the
linear R, G and B (not luminance) [S35807]. Where the visible image
does not fill the coded picture (letterbox bars), the average is
taken over the visually relevant region only [S35807]. Write 0 only
when no bound is known; a bar-diluted value understates real load.

## Checks

1. Edition named for every ITU document cited.
2. White and Graphics White at 75 per cent HLG or 58 per cent PQ; a
   marker on the scope.
3. Each face read against its Table 2 row and the weak-data note.
4. Any 100 to 203 move names the method (steps 1 to 4) and the gamma.
5. HLG gamma written with its LW and the formula used.
6. MaxFALL measured on the active image, not the letterboxed frame.
