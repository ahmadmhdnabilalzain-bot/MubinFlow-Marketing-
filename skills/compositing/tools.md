# Tools of the composite pass

Verified: 2026-12-06

What the role operates, what the settings are, what a program can do
and what it cannot. The repository's edit suite is a draft engine; the
finished composite needs a connected tool or service; no person makes
one for us.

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

## Desk compositing artists (knowledge; we hold no seat)

Layer-based tools stack layers; node-based tools connect operations in
a graph [S6]. The agent specifies the task and the measures and
records the result; an agent cannot drive any of them today except
Blender through its engine. Behaviour of a version not read is
`[unverified]`. The package and the return are in
[hand off to Nuke and After Effects](
playbooks/hand-off-to-nuke-and-after-effects.md).

- **Nuke** (Foundry): node graph. Roto (shapes only) and RotoPaint
  (shapes and paint, for rig removal and dustbusting) [S36]. Choose
  for clean plates, multi-pass inputs and studio pipelines. Gets: a
  repeatable graph (`.nk`). This agent gets the same by a written
  package, a returned project file and its own measures.
- **Fusion** (DaVinci Resolve's node page [S26]): hard keys, hand roto,
  planar and camera tracks, clean plates, reflections; comp beside the
  grade and delivery.
- **After Effects** (Adobe): layered comps, expressions, templates; AI
  object matte (Roto Brush family) [S37]; Content-Aware Fill for
  removal, modes Object and Surface, lighting correction [S38]. A
  fill is a layer to check, not a finished patch. Choose for social
  and brand work and client templates.
- **Mocha Pro** (Boris FX): planar tracking, roto, removal, PowerMesh
  warp tracking; plug-in for After Effects, Nuke, Fusion and others, or
  standalone [S34]. Choose when the track is the hard part.
- **Photoshop** (Adobe): layered, colour-managed stills, smart objects,
  masks, Content Credentials on export [S40]. The agent writes the
  layer spec ([stills pass](playbooks/stills-pass.md)).
- **Blender compositor**: the one desk tool the agent can run, through
  the engine ([blender](../blender/SKILL.md)).

Use: hard keys, hand roto, planar and camera tracks, clean plates,
reflections, relight by normals. Briefs for each task are in
[brief the desk](playbooks/brief-the-desk.md) and
[brief enlargement and repair](playbooks/brief-enlarge-and-repair.md).

## Services (a model, a hosted API)

- Matting services exist; each is a paid request. Video enlargement,
  interpolation and video inpainting models exist but we use none:
  only Muse Video 2 and Happy Wan make video (4pa, 5ay).
- **Rule**: only as an `effects` asset of the signed generation plan,
  inside its estimate. The key reaches the request by header from the
  host; the agent holds none.
- **Check** every result as data: face, label, flicker, edges.
- **Terms**: read before use: licences for commercial use vary; a
  term not read is our judgement only, so the service is not used.
- **Pitfall**: the maker's own sample is not a test of your shot.

## Measures from frames

The agent works from code measures (difference scores, luminance
series) and the watching note, never from frames of a video (4ox)
(video-editing's inputs file); it does not watch. Use:

- Edge strips outside a matte against the plate (halo).
- Luminance and colour statistics of flat patches (blacks, neutral,
  noise).
- Frame-to-frame difference of a region (boiling, flicker).
- Track slip in pixels from anchor positions.
- Structural similarity between a result and a reference of the same
  frame [S17].
- A banding strip at four times contrast.

State what each cannot tell you: smoothness, feel and "looks right"
are for a blind model viewer.

## File and colour handling

Alpha: say straight or premultiplied (alpha framework). Images with
alpha travel as sequences or as a colour clip with a matching matte
clip. Working space and bit depth are named in the pass. Keep originals;
write results beside them with the shot id and frame range in the name.

## Pitfalls across tools

- A tool's default key or fill is not a finished matte or patch.
- A transform that is not recorded cannot be repeated.
- A format change drops alpha or bit depth silently.

## `film_finish` (the host's finishing tool)

- Use: act `composite` renders frames or a draft of the composited film for
  your composite pass. One act a call, named with a key (a retry with the same
  key acts once) and the timeline's stored file. The call answers at once with
  a job; call act `wait` with the job for its result.
- Gate: a pass needs its earlier pass signed. The host refuses a `composite`
  before the rough cut is signed off.
- Gives: a file or frames by reference, the measures, and for an export
  whether the file passed its delivery profile and the viewer (`deliverable`).
  Engine, device and machine time are the company's own: never write them in a
  document the client reads.
- Pitfall: a draft is for looking and is never a deliverable; an export is
  refused with the checker's own reasons when the file is off its profile.

## Choosing

Pick the tool by the task and who holds the seat:

- A cut-out, a key or a patch that must be repeatable, and a Nuke
  seat exists: Nuke. Without a seat, the free route below.
- No paid seat and 2D work: Natron (`library/h5/tools-natron.md`) or
  Fusion free; the first has a command line for batch, the second has
  better tracking tools.
- Social or brand work in layers with client templates: After
  Effects as the hand-over target.
- A track that will not hold: Mocha Pro planar track first, then any
  host.
- A 3D object, relight or turntable: Blender through its engine
  (`../blender/SKILL.md`).
- A draft, a conform or a steady only: the edit bench. Never a
  finish.
- A model service: only when the plan has an effects asset and the
  estimate covers it.

Near alternative: doing every step in one tool. Right when the shot
is short; wrong when the hand-over target is a studio's graph.

## Decision rule

Name the tool in the pass with its version. If the version is not
read, tag its behaviour [unverified]. If the job needs a function
the tool lacks (deep, stereo, Cryptomatte), change the tool before
starting, not after the first render.

Vendor settings read on 14 December 2026, with source ids, are in
[vendor read, December 2026](vendor-read-2026-12.md).
