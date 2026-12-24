# Colour in OpenColorIO and ACES

Verified: 2026-12-13 (Blender 5.3).

Read for: colour management, view transforms, HDR, intermediate files,
and the order of a grade. The finishing engine's own grade is in
engine-support.md; grading craft is in
[video-editing](../video-editing/SKILL.md) `colour-grading.md`.

Fits: colour management, view transforms, HDR, intermediate files and the
order of a grade.

Not for: the finishing engine's own grade (engine-support.md) or grading craft
(video-editing `colour-grading.md`).

## One pipeline, four stages

1. **Input.** Every source has a colour space. Camera or phone video
   is read through the `video_rec709` role, which is sRGB unless the
   config says Rec.1886 [S9]. A PNG or JPEG is sRGB. A data map is
   `data`. Wrong input space is the commonest cause of "washed" or
   "crushed" footage: check it before touching a grade.
2. **Working space.** Rendering, compositing and every float image in
   memory use the `scene_linear` role [S9]. The bundled config offers
   ACEScg as a working space, ACEScc for grading and camera input
   spaces [S9]. Wide-gamut work needs ACEScg or Linear Rec.2020 with
   a Display P3 or Rec.2020 display [S10].
3. **View.** One view transform, once, at the end. Never apply a
   view to something already viewed (a rendered PNG that goes back
   into the sequencer is display-referred: sRGB in, Standard view).
4. **Output.** The file's colour tags follow the scene display unless
   the output panel overrides them [S10][S11].

## Choosing the view

- **Standard**: no tone mapping. Use when the look is already baked
  into the footage, as in a filmed edit or a graphics-only film [S10].
- **AgX**: photoreal CG with bright, saturated light; 16.5 stops and
  it desaturates over-exposed colour as film does [S10]. Filmic is
  deprecated; do not choose it for new work [S10].
- **ACES 1.3 or 2.0**: photoreal work that must match other ACES
  tools. 2.0 has gentler highlight roll-off and less mid-tone
  contrast than 1.3 [S10].
- **Khronos PBR Neutral**: product shots where a brand colour must
  survive the render; it is designed to keep sRGB base colours
  faithful under grey-scale light [S10]. This is the default for a
  product on a plain set; ACES and AgX can shift hue in saturated brand
  colours. [judgment]
- **False Color**: an exposure check, never a delivery view. Middle
  grey sits in the 16 to 22 per cent band; the top clip is white
  [S10].

Decision rule: filmed footage with a graded look takes Standard; CG
with bright highlights takes AgX or ACES 2.0; a brand-colour product
takes PBR Neutral; whichever is picked, the same view is used for
every shot of one film. [judgment]

## Intermediate files

- Render passes and plates to **OpenEXR**, float, in the working
  space. Lossy files are only for delivery [S11].
- A linear EXR looks dark and flat when opened: it is not wrong.
  `View as Render` shows it as rendered; `Save as Render` writes it
  to PNG or JPEG with the view applied [S10].
- Image sequences restart cleanly after a failed render; a movie
  file may be unplayable. Render frames first, encode second [S11].

## HDR delivery

A film is HDR only when the destination plays it and the client has
asked. The requirements [S10]:
- display set to Rec.2100 PQ or HLG;
- codec H.265 or AV1, bit depth 10 or 12;
- 10-bit PQ is the safest default.

Two sources, two numbers (read 2026-12-13):
- Blender writes HDR video with 100 nits diffuse white, "to match the
  convention in most video players and browsers", and HDR stills (AVIF
  or PNG) with 203 nits [S10][S4002].
- ITU-R BT.2408-9 (03/2026), a Report on HDR television production,
  sets HDR Reference White, the diffuse white of a 100 per cent white
  card, at 203 cd/m2 on a PQ display (58 per cent PQ, 75 per cent
  HLG on a 1,000 cd/m2 display), with graphics white at the same
  level; it gives one level for video, none for stills [S4001].

So stills agree. A Blender video places the same white at 100 nits,
about half the BT.2408 level (203 / 100 = the report's 2.03 scale
factor [S4001]). Rule: for an HDR video meant to sit at that level, raise the
exposure of a Blender HDR video by 2.03 times, about one stop, or
regrade the white to 203 in the finishing tool; for web delivery to
players that follow the 100-nit convention, leave it, and state which
white the file carries [judgment on the choice]. Mastering views exist
for 500, 1000, 2000 and 4000 nits [S10]. When the platform or the
client's screens are SDR, deliver SDR and say so: an HDR file shown on
an SDR path looks flat.

## Configuration in a headless run

Blender reads the config from `BLENDER_OCIO`, then `OCIO`, then the
active project, then its bundled config [S9]. A rented machine must
log the source and path (Render Properties, Color Management,
Advanced) so a colour difference can be traced [S9]. 5.3 adds a
per-project config, and `interop_id` on colour spaces, so a script
should compare `interop_id` (for example `srgb_rec709_display`), not
the display name, which differs between configs [S6][S8].
Set `OCIO` before launch; a config changed in a project needs the
file reloaded to apply [S9].

## Bit depth and banding

8-bit holds 256 levels a channel and bands in skies, vignettes and
grain-free gradients; 10-bit holds 1,024 and is available for H.264,
H.265 and AV1; 12-bit for H.265 and AV1 [S11]. Rule: grade and render
at 10-bit or better, add grain before the final encode, and encode
8-bit only for the destination that needs it. [judgment]

## Worked mini-example

A skincare packshot film for Sahaab Skin Clinic's product line
(fixture client; AED prices not needed). Brand teal on the pack must
read as the brand teal.
- Scene lit with neutral light, rendered scene-linear.
- View: Khronos PBR Neutral, so the teal base colour is not shifted
  by tone mapping [S10].
- Rendered to EXR; encoded once to 10-bit H.264 for web.
- Check: sample the pack's teal in the rendered frame and compare to
  the brand sheet value; a drift above the brand's tolerance sends
  the shot back, not into a grade fix. [judgment]

## Failure modes

- Footage looks milky: input read as linear or log as sRGB.
- Highlights clip yellow: a view with no desaturation (Standard) on
  CG; switch to AgX or ACES 2.0.
- Two shots differ in tone: two views, or one shot viewed twice.
- Banding: 8-bit chain; raise depth, add grain.
