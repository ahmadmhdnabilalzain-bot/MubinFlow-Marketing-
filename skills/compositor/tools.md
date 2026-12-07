# Tools of the compositor

Verified: 2026-12-06

What the role operates, what the settings are, what a program can do
and what it cannot. The repository's edit suite is a draft engine; the
finished composite is a person's work in a desk tool today.

## The edit bench (this repository)

- **Use**: conform clips to frames; measure shake and steady it;
  denoise; match colour; shape-mask local correction; studio graphics
  and titles; render stills, a draft and a final; write the timeline in
  interchange forms (OTIO, FCPXML, EDL). Before-and-after is produced
  for every change.
- **Settings that matter**: steadying smoothing and zoom (a zoom above
  12 per cent softens, framework: track and attach); denoise strength
  (start low; see grain framework).
- **Limits**: it refuses cut-out, relight, removal, enlargement and
  new frames with `not-connected` and says what would do the work
  (who does the work). One picture track: no picture-in-picture. Grade
  and steady are draft quality. A render says which engine made it.
- **Output**: an FFmpeg re-render drops metadata it is not told to
  carry; nothing here signs a Content Credentials manifest [not
  confirmed for the host].
- **Pitfall**: treating a draft as a finish.

## FFmpeg filters (draft engine, host program)

From the filters documentation [S7]:

- `chromakey` (colour in YUV, `similarity`, `blend`) and `colorkey`;
  `despill` with a type and a mix for a green or blue screen.
- `alphamerge`, `alphaextract` (carry an alpha as a grey clip),
  `premultiply` and `unpremultiply`.
- `hqdn3d` high-quality 3D denoise: spatial and temporal strengths.
- `minterpolate` motion interpolation: modes dup, blend and mci; it
  tears on real footage and is not offered for client work.
- `delogo`: a rectangle interpolated from its surroundings; for flat
  corner marks only.
- `vidstabdetect` and `vidstabtransform` (steadying) if the build has
  them [S7]; their library's licence is not on the legal page [S19]
  and is not confirmed here, so the host decides the build.
- Licence: FFmpeg is LGPL; some optional parts are GPL [S19].
- **Pitfall**: a one-line filter that looks right on one frame.

## Desk compositors (a person's tools)

Layer-based tools stack layers; node-based tools connect operations in
a graph [S6]. DaVinci Resolve's Fusion page is node-based, built into
Resolve, with 2D and 3D tools for retouching, repair and effects [S26].
Use: hard keys, hand roto, planar and camera tracks, clean plates,
reflections, relight by normals. The agent specifies the task and the
measures and records the result; an agent cannot drive them today.
Behaviour of a particular desktop tool is `[unverified]` unless read.

## Services (a model, a hosted API)

- Video enlargement, frame interpolation, video inpainting and
  matting services exist; each is a paid request.
- **Rule**: only as an `effects` asset of the signed generation plan,
  inside its estimate. The key reaches the request by header from the
  host; the agent holds none.
- **Check** every result as data: face, label, flicker, edges.
- **Terms**: read before use: licences for faces and commercial use
  vary, and some face-repair models are not for commercial use
  (the pipeline research notes this; terms still to be read for each
  service) [unverified].
- **Pitfall**: the vendor's own sample is not a test of your shot.

## Measures from frames

The agent works from sampled frames, difference scores and luminance
series (video-editing's inputs file); it does not watch. Use:

- Edge strips outside a matte against the plate (halo).
- Luminance and colour statistics of flat patches (blacks, neutral,
  noise).
- Frame-to-frame difference of a region (boiling, flicker).
- Track slip in pixels from anchor positions.
- Structural similarity between a result and a reference of the same
  frame [S17].
- A banding strip at four times contrast.

State what each cannot tell you: smoothness, feel and "looks right"
are for a viewer or a person.

## File and colour handling

Alpha: say straight or premultiplied (alpha framework). Images with
alpha travel as sequences or as a colour clip with a matching matte
clip. Working space and bit depth are named in the pass. Keep originals;
write results beside them with the shot id and frame range in the name.

## Pitfalls across tools

- A tool's default key or fill is not a finished matte or patch.
- A transform that is not recorded cannot be repeated.
- A format change drops alpha or bit depth silently.
