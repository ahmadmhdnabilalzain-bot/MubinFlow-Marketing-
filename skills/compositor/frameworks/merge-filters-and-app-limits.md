# Framework: merge operations, filters and application limits

Verified: 2026-12-14 [S35606] [S35607] [S35608] [S35609].

## Merge operations (Nuke 17.1 Merge node) [S35606]

Most operations expect premultiplied inputs. `matte` is the exception:
it is premultiplied-over for unpremultiplied images. Default is
`over`. A is the foreground input, B the background.

- over: A + B(1-a). The default. Hard edges need a premultiplied A.
- under: A(1-b) + B. Over with the roles reversed.
- atop: Ab + B(1-a). A only where B exists (a label on a pack).
- in: Ab. A only inside B's alpha. out: A(1-b). mask: Ba.
  stencil: B(1-a), so a hole cut from B by A's alpha.
- matte: premultiplied over; feed unpremultiplied images.
- plus: A + B. Can pass 1.0: right for light (fire, glow, flare),
  wrong for solid objects.
- screen: A + B - AB where both are between 0 and 1, else the
  maximum of the two. Looks like plus without the blow-out, but above
  1.0 it falls back to max: highlights stop adding [judgment: check
  a bright flare against plus].
- hypot: sqrt(A^2 + B^2). Between screen and plus, and works above 1.
- max, min, minus (A-B), from (B-A), difference abs(A-B), average
  (A+B)/2, geometric 2AB/(A+B) when both are above 0.
- multiply: AB, unless both are negative (then A). Tints and shadows.
  divide: A/B when B is above 0, else A.
- overlay: 2AB if 2B is under 1, else 1 - 2(1-A)(1-B). soft-light,
  hard-light, color-dodge B/max(1-A,B), color-burn
  1-(1-B)/max(A,1-B), exclusion A+B-2AB: display-referred looks, not
  for scene-linear light; use them only on a graded, viewed copy.
- conjoint-over: use when A and B share an edge and A hides B (the
  same object cut twice); disjoint-over: objects touch along an edge
  and do not overlap. Plain over leaves a faint seam in both.

Controls: `mix` 0 to 1 fades the merge; `mask` limits it (default to
the non-black area); `alpha masking` off applies the same maths to
alpha, on gives a + b - ab; `video colorspace` converts to the 8-bit
space and back (leave off in linear work); `set bbox to` union
(default), intersection, A or B (a union with a huge plate slows a
comp: use A or B); `metadata from` B by default [S35606].

## Filters on a transform or reformat [S35607]

Default is Cubic. A filter decides how pixels are averaged when the
image is scaled, rotated or moved.
- Impulse: original values, no smoothing; pixel look; use for a data
  pass (id, depth, mask edges you must not blend).
- Cubic: some smoothing. Keys: smoothing and minor sharpening.
  Simon: medium sharpening. Rifman: significant sharpening.
- Mitchell: smoothing plus blur that hides pixelation.
- Parzen: the most smoothing of all.
- Notch: flat smoothing; tends to hide moire.
- Lanczos4, Lanczos6, Sinc4: sharpen, useful when scaling down;
  Lanczos4 least, Sinc4 most.
Sharpening filters can ring. Tick `clamp` against halos; but clamp
cuts values above 1.0, so do not clamp light elements [judgment].
`black outside` is on by default: off fills with edge pixels.

## Limits of the applications read today

- After Effects: composition up to 30,000 x 30,000 px (a 30,000-px
  square at 8 bits per channel needs about 3.5 GB; your limit may be
  lower with the machine's RAM). Composition duration up to three
  hours: footage past three hours does not display correctly [S35608].
- Blender 5.3: 1,048,574 frames a scene (24 fps: 12 h 8 min; 25 fps:
  11 h 39 min; 30 fps: 9 h 42 min; 60 fps: 4 h 51 min). Positions are
  single-precision: values inside -5,000 to +5,000 are reliable.
  Name limits: directory 767, file name 255, file path 1,023
  (Blender's own list says it gives common limits only) [S35609].
- Photoshop and Mocha Pro: limits on layers, document size and
  tracking layers were not read today (the Adobe pages opened do not
  state them; Boris FX documentation was not reachable). Ask the desk
  person for the version's limits; never quote a figure from memory.
- Nuke: the Merge and Transform pages read give no limit on inputs
  or nodes. A merge takes any number of A inputs (A1, A2 spawn as
  you connect) [S35606].

## Check: a merge plan

1. Name the operation of every merge and the alpha type each input
   carries. Done when no `over` takes a straight A.
2. Light elements use plus or screen on linear data; solid ones over.
3. Data passes are scaled with Impulse only.
4. Write the longest shot and the biggest frame against the tool's
   limit above. Worked case: a 3-hour-and-a-minute After Effects comp
   of a long live feed fails at the end; split it at 2 h 59 min.
