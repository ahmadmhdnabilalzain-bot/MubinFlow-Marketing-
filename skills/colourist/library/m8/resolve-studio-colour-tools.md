# Resolve Studio colour tools and the open routes that stand in

Verified: 2026-12-14

When you need X, read from the line of Y:
- Which tools the free edition has and which need Studio: "Editions".
- How the Studio noise reduction is set: "Noise reduction".
- Isolate a person or object by clicks: "Magic Mask".
- Fix a flickering exposure or auto white balance: "Color Stabilizer".
- What to do without Studio: "Open routes".
- Which tool for which brief: "Choosing".

## When to use

Use it before promising a client any of these tools. LEDGER 4bv keeps
Resolve free as a reserve and Studio is deferred: Studio needs the
owner (a purchase). Facts below are from the vendor product pages and
the Resolve 20 Reference Manual (July 2025) [S10703][S10704]. None of
the Studio tools ran here, because Studio is not installed. The open
routes did run, and are measured.

## Editions

The vendor page, read today: the free edition edits and finishes up to
Ultra HD 3840 x 2160 at 60 fps, works with virtually all 8-bit video
formats, and has luma, HSL and 3D keyers, a colour warper, HDR tools
and multi-user collaboration; Studio is listed at 295 US dollars and
adds the Neural Engine, temporal and AI spatial noise reduction, text
based editing, Magic Mask, film grain, 10-bit video to 120 fps and
resolutions beyond 4K [S10704]. The manual marks these as Studio only:
Magic Mask v2, Noise Reduction, Color Stabilizer, Film Grain, Film Look
Creator, Lens Blur, Lens Flare, Lens Reflections, Lens Distortion,
Depth Map, Face Refinement, Relight, Object Removal, Surface Tracker,
the HDR light level report and Super Scale [S10703]. Dolby Vision
grading controls come with Studio but "advanced trim controls" need a
separate Dolby licence [S10704]. Rule: the grade pass names the
edition, and a Studio-only tool in the plan reads "needs the owner"
(`../../playbooks/resolve-node-finishing.md`).

## Noise reduction

Two parts, usable together or apart [S10703]. Temporal NR averages
frames and has: Frames Either Side 0 to 5 (0 applies none; 1 may suit
fast movement), Motion Est. Type (Faster default, Better, None),
Motion Range (Small, Medium, Large), Luma and Chroma Threshold 0 to
100, a Motion threshold 0 to 100 with a default of 50, and Blend.
Spatial NR has modes Faster and Better (and a third) with the same
controls [S10703].
Rule: temporal first, in small amounts, on a locked shot; spatial for
what is left. Starting point: 1 to 2 frames either side, the manual's
default Motion threshold, luma threshold well below 100 [judgment].
Trap: too high a threshold removes fine detail and too high a Motion
setting smears movement; check on a frame with a hand or a flag moving.
Trap: denoise before grading, because a grade that lifts shadows lifts
the noise.

## Magic Mask

Magic Mask v2 builds a mask from clicks: blue clicks add a person or
feature, red clicks remove; clicks are tracked forward and backward
and the mask is generated live for each frame; a paint tool fixes a few
frames and "for anything more than fixing a few frames" the clicks
should be refined instead [S10703]. Rule: click the centre of the part,
track, scrub the whole shot, fix by clicks. Trap: look-alike colours
(a wooden board and a wooden dish) need red clicks; reflections are
handled in v2 but check them. Not for hair edges on a key with a
fine matte; use a qualifier plus a window (`resolve-node-tree.md`).

## Color Stabilizer

Evens out exposure and colour shifts caused by auto exposure, auto
white balance or aperture changes: it analyses a frame you choose as
the target and matches the others to it [S10703]. Rule: use it before
grading, on clips without clipped highlights; in the colour page grade
the highlights to 1023 or under first and place it on a node after
that [S10703]. Region of analysis: Entire Frame, or Selected Area
tracked with the FX Tracker. Trap: grading first gives unpredictable
results [S10703].

## Open routes

Run here on 14 Dec 2026 (FFmpeg 6.1.1): a synthetic 10-frame 320 x 180
test clip had temporal and chroma noise added (`noise=alls=20:allf=t+u`)
and each denoiser was scored against the clean clip with `psnr`:
- noisy clip: 32.95 dB average;
- `hqdn3d=4:3:6:4.5`: 34.01 dB; `hqdn3d=8:6:12:9`: 37.17 dB;
- `atadenoise`: 33.04 dB;
- `nlmeans=s=3:p=3:r=7`: 41.62 dB, but 0.27 s against about 0.08 s.
The test pattern has flat areas, which flatters `nlmeans`; real
footage with texture will score lower and can smear detail, so run it
on the real shot and judge a crop at 100 per cent [judgment].
Other free routes: a flicker fix with `deflicker` or `tmidequalizer`
(`../../tools.md` for the draft-engine limit); a mask by qualifier and
window rather than clicks; relight with a window and a power curve
(`../h3/relight-and-primaries.md`). Nothing here replaces Magic Mask
on a moving person; say so: a licence needs the owner.

## Choosing

- A noisy low-light phone clip for a social cut: `hqdn3d` or
  `nlmeans` in the draft engine, crop checked. Not Studio noise
  reduction unless the owner has bought the licence.
- A person to be graded apart on a moving shot: Magic Mask, needs the
  owner. Not a hand-tracked window for twenty shots: slower and edges
  fail.
- A run of clips with auto exposure drift: Color Stabilizer before the
  grade, or lock exposure on the next shoot (`brief-the-shooter.md` in
  `../../playbooks/`). Not a manual keyframed gain: it never matches
  frame by frame.
- A client who needs advanced Dolby Vision trims: a separate Dolby
  licence and a reference display; needs the owner
  (`../h3/dolby-vision-and-hdr-trims.md`).
