// The one way a film is marked Rec.709. Newer ffmpeg takes a frame's
// colour from the filter graph, so the output options alone no longer set
// the primaries and the transfer: every filter chain that writes a film
// a client may receive ends with one of these.

export const TAG_709 = 'setparams=color_primaries=bt709:color_trc=bt709'
  + ':colorspace=bt709:range=tv';

/** For RGB frames, or any other: a real conversion to BT.709 and TV
 * range in one step, by what the source says of itself (untagged counts
 * as BT.601, as ffmpeg reads it), then the tags. Tags alone would shift
 * the colours. */
export const rgbTo709 = (pix = 'yuv420p') =>
  `scale=out_color_matrix=bt709:out_range=tv,format=${pix},${TAG_709}`;

/** The ending of every yuv420p film chain. */
export const END_709 = rgbTo709();

/** A filter chain with its ending; `-vf` on its own where it has none. */
export const chain = (...parts) => parts.filter(Boolean).join(',');
