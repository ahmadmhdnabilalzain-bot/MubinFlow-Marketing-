# Open code: FFmpeg matte filters, OpenCV, Python, ComfyUI

Verified: 2026-12-14

When you need X, read from the line of Y:
- A draft key, despill, blur or alpha with FFmpeg: "FFmpeg".
- A measure, a solve check, a patch or a warp in Python: "OpenCV".
- A model workflow: "ComfyUI and open models".
- Which route for which brief: "Choosing".

## When to use

Free tools that run here. They make drafts and measures; the final
composite is done in Blender or a connected service. `tools.md` has the
host's own tools; this file is the code route.

## FFmpeg

Filters read in the installed build and in the manual [S7208].

- `chromakey` works in YUV: color, similarity (0.00001 to 1, default
  0.01), blend. `colorkey` works in RGB. `hsvkey` keys a hue and
  saturation range. Start similarity near 0.1 to 0.15 and blend 0.05
  to 0.1; widen only to remove noise.
- `despill`: type green or blue, mix (0 to 1, default 0.5), expand
  (default 0), red, green, blue scale (green -1 default), brightness,
  alpha.
- `lenscorrection`: cx, cy, k1, k2 and an interpolation type.
- `tmix` averages frames with weights, and `minterpolate` makes added
  frames (mi_mode mci, mc_mode obmc, me_mode bilat by default).
- `alphamerge` writes the luma of a second input to the first's alpha;
  `maskedmerge` joins two streams with a mask; `premultiply` and
  `unpremultiply` exist too.
- Ran here (FFmpeg 6.1.1): a green frame with an overlaid patch through
  `despill=type=green:mix=0.5`; `chromakey=0x1ec832:0.12:0.08` and
  `format=yuva420p`; `lenscorrection=k1=-0.2:k2=0.05:i=bilinear`;
  `tmix=frames=3:weights='1 1 1'`; `alphamerge`; and
  `minterpolate=fps=24:mi_mode=mci`. All six ran and wrote frames.
- Trap: the output pixel format. A PNG with alpha is `rgba`; an MP4
  has no alpha; a ProRes 4444 or a PNG sequence does (see
  `frameworks/alpha-colour-and-bit-depth.md`).

## OpenCV and Python

OpenCV is Apache 2.0 [S7217]. Installed here: numpy 2.5.3, OpenCV 5.1.0,
scikit-image 0.26.0, scipy.

- Lens: `calibrateCamera` returns the RMS reprojection error;
  `undistortPoints`, `undistort` and `projectPoints` are the maths of
  `camera-match.md`. Ran here: calibration on a synthetic checkerboard
  gave an RMS of 0.13 to 1.12 px for tracking noise of 0.1 to 0.8 px.
- Inpaint: `cv2.inpaint(img, mask, 5, cv2.INPAINT_TELEA)` (or `_NS`).
- Warp: `cv2.getPerspectiveTransform` and `cv2.warpPerspective` for a
  four-corner screen.
- Measures: edge flicker is the mean absolute change of the alpha
  between frames in a still region; a colour distance is delta E in
  Lab (`skimage.color.rgb2lab`). See `frameworks/matte-quality.md`.
- Rule: Python reads frames as 8 bit; for 16 or 32 bit use OpenEXR
  [S7211] and keep linear light.
- Trap: BGR order in OpenCV. A swap gives orange skin and blue skies.

## ComfyUI and open models

- Not our tool: we use no upscaler and no other picture maker (4pa).
ComfyUI runs inpainting, upscaling and depth models in a node graph.
  Not installed here and no weights are downloaded; this is the
  hand-over route: the brief names the model, its licence read today,
  and the host.
- Licence table: `ai-matting.md` ("Licences"), `clean-plates-and-
  beauty.md` ("Inpainting"), `relight-with-depth.md` ("Depth").
- Rule: save the workflow file and the model hashes with the result.
- Trap: a model's weights can be non-commercial while its code is not.

## Choosing

- Fits a draft or a one-off measure: FFmpeg or Python here. Not the
  deliverable.
- Fits a batch of many stills: Python and OpenCV. Not by hand.
- Fits a tricky removal: a model through ComfyUI, with the licence
  checked. Not for text or faces.
- Does not fit: a hero matte or a shot with long hair; use a matting
  service or change the shot.
- The commands are what the tool's manual gives, not standards.
