# Transparency and delivery of motion elements

Read when a motion element must carry alpha (a lower third, a sticker,
a logo sting, a transition) or be handed to an editor, a web page or
a platform. Output sizes and ceilings are in
[platform-specs](../platform-specs/SKILL.md); export presets and the
delivery of a finished programme are at home in video-editing
`export-and-delivery.md`. This file states which formats carry alpha,
and how to produce and check them.

Verified: 2026-12-06

Fits: a motion element that must carry alpha (a lower third, a sticker, a logo
sting, a transition) or be handed to an editor, a page or a platform.

Not for: output sizes and ceilings (platform-specs) or the export of a
finished programme (video-editing `export-and-delivery.md`).

## Formats that carry alpha

- **Apple ProRes 4444 and 4444 XQ**: 4:4:4:4 with a mathematically
  lossless alpha of up to 16 bits; target rates about 330 and 500
  Mbps for 1920 by 1080 at 29.97 fps [S27]. The editor interchange
  choice: supported by Final Cut Pro, Premiere and Resolve [S6].
- **WebM with VP8 or VP9 and a `yuva420p` pixel format**: browsers
  that play it with transparency include Chrome and Firefox [S6]; the
  container marks alpha with an `AlphaMode` element and carries the data
  as additional block data [S43]. A web overlay file.
- **HEVC with alpha**: Apple's frameworks read, write and play it
  (the sample is from WWDC 2019 session 506) [S33]. A second web file
  for browsers on Apple platforms. Browser support must be tested in
  the browsers the client's audience uses. [unverified]
- **PNG sequence**: a PNG per frame, lossless with alpha; very large.
  A renderer produces PNG frames when a transparent video is asked
  for [S6].
- **Hap with alpha**: a codec built for live playback; FFmpeg offers
  the `hap_alpha` format [S28].
- **Vector formats** (Lottie, Rive, SVG): transparent by nature
  ([character-and-rigs.md](character-and-rigs.md)).

Formats with no alpha (assume none unless a player proves otherwise):
H.264 in MP4, most social platform uploads, GIF beyond one bit of
transparency. [unverified] Social platforms take flat video: for them
bake the element onto its background in the render and deliver that.

## Producing alpha in a code renderer

In HyperFrames, the product's renderer: `--format webm` or `mov` with a
transparent page ([tool-hyperframes.md](tool-hyperframes.md)). The codec
and profile flags below are Remotion's, read for study only.

- Leave the composition background empty (no solid colour) so the
  checker pattern shows in the preview [S6].
- WebM: PNG frames, VP8 or VP9, pixel format `yuva420p` [S6].
- ProRes: codec `prores`, profile `4444` or `4444-xq`, pixel format
  `yuva444p10le`, PNG frames [S6][S17].
- A video clip with transparency used inside a composition extracts PNG
  frames, which is slower than the default [S16].
- On a distributed render, transparent VP8 or VP9 can flicker at the
  boundaries between chunks because alpha encoding depends on earlier
  frames; prefer ProRes with alpha, or render the WebM in one pass [S6].

## Straight or premultiplied

State the alpha mode in the hand-off. A mismatch gives dark or bright
fringes ([compositing-basics.md](compositing-basics.md)) [S44][S28].
When a receiving tool lets the user interpret the file, say which
mode to pick.

## Choosing, and file size

- To an editor for more work: ProRes 4444.
- On a web page as an overlay: WebM VP9 plus an HEVC alpha file; test.
- To a social platform: no alpha; bake the background.
- A loop that must be tiny: Lottie or an animated vector.
- File size estimate: data rate divided by 8 times seconds. 330 Mbps
  for 5 seconds is about 206 MB; a lower third in ProRes 4444 is not
  a web file.

## Checks (file data and frames)

1. The pixel format contains an alpha channel (`yuva`, `rgba`, `argb`
   or `bgra`) in the file data (input 6, video-editing `inputs.md`).
2. Alpha statistics: first frame of an entering element has
   maximum alpha 0 where designed; the minimum is 0 away from the
   element; the holds have full alpha inside it.
3. Composite the file over a magenta frame and a white frame and sample
   edge strips: no dark halo on white, no light halo on magenta (more than
   8 per cent luminance difference beyond 3 px of the edge).
4. Frame count and frame rate equal the spec; first and last frames as
   designed.
5. Colour: sampled brand colours equal the sheet's hex values.
6. Playback in the target player: `viewer-or-check`.

## Failure modes

- A black rectangle where transparency was expected: the file has no
  alpha, often an H.264 export.
- A dark fringe on white: premultiplied read as straight.
- Flicker at chunk boundaries in a transparent WebM from a
  distributed render.
- A 5-second ProRes sticker sent to a web page.
- Alpha present in the file but the player drops it.

## Read today (2026-12-14)

MDN's video codec guide says VP8 and VP9 can carry an alpha channel in
browsers that support it, and that Safari does not support alpha
transparency in VP8 or VP9 video [S16012]. So a WebM overlay alone
shows an opaque or black rectangle on Safari, on iPhone included. The
usual answer is two sources: WebM VP9 with alpha for Chrome, Edge and
Firefox, and HEVC with alpha (Apple's frameworks) for Safari, chosen by
`<source type>` order, tested on a real iPhone. [unverified] for any
browser version not tested here. Where one file must play everywhere,
bake the background in, or use Lottie or an animated SVG.

## More choosing

- Overlay on a page for all browsers: WebM VP9 alpha plus HEVC alpha
  with a `type` on each `<source>`; a poster and a still for reduced
  motion. If either file is missing, the page shows the still.
- Overlay in an editor: ProRes 4444; the editor decides the mode.
- Over footage inside a render: composite in the renderer, not as a
  second file.

More traps: a WebM sticker tested only in Chrome; a HEVC file with
the wrong codec tag so Safari ignores it; shipping both files without
reduced-motion handling; a ProRes 4444 for web.
