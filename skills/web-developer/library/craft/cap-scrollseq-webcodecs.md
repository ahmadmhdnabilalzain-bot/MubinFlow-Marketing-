# Scroll-scrubbed video with WebCodecs: exact frames, no seek lag

Verified: 2026-12-15

Read when the video variant of [scroll sequence](cap-scrollseq.md)
stutters or lags on `currentTime` seeks, or the frame under the
scroll must be exact. This replaces the seek loop with a decoder you
drive yourself. It is an upgrade, not the default: the seek loop in
that page stays the fallback.

## Technique

Encode the clip with every frame a keyframe (as in the scroll
sequence page). Split the file into encoded chunks once, then for
each scroll position decode the one chunk that matches, paint the
frame on a canvas, and close it. Every chunk stands alone, so any
frame can be decoded in any order. [S41133][judgment]

```js
const dec = new VideoDecoder({
  output: (f) => { ctx.drawImage(f, 0, 0, cw, ch); f.close(); },
  error: (e) => fail(e),
});
const cfg = { codec, codedWidth, codedHeight, description };
if (!(await VideoDecoder.isConfigSupported(cfg)).supported) return fail();
dec.configure(cfg);

let want = -1, busy = false;
function onScroll(p) {               // p: smoothed progress 0..1
  want = Math.round(p * (chunks.length - 1));
  if (!busy) pump();
}
async function pump() {
  busy = true;
  while (want !== shown) {
    shown = want;
    dec.decode(chunks[shown]);       // each chunk is a keyframe
    await dec.flush();
  }
  busy = false;
}
```

Rules: always call `frame.close()`, or the decoder stalls after a few
frames; keep one decode in flight and chase the latest target (the
same rule as the seek loop); take chunk lists and the `codec` string
and `description` from the demuxer, not by hand. [S41133][judgment]

## Demuxing

Our builder does not list `mp4box.js`, so a page built here cannot demux
an `.mp4`: use the seek loop. The steps below are for a client site that
may take the library.

WebCodecs decodes chunks; it does not read an `.mp4`. Read the file
with `mp4box.js` (BSD-style licence, three clauses) to get the track,
the sample list and the codec description [S41134]. Do this in the
scene's own module after first paint, never in the head.

## Support, read 15 Dec 2026

From the compatibility data behind MDN [S41123]: `VideoDecoder` and
`VideoFrame` are in Chrome and Edge 94, Firefox 130 (desktop only,
not Firefox on Android) and Safari 16.4 on Mac and iPhone. MDN marks
the API not Baseline for that reason [S41133]. It needs HTTPS.
Support for the API says nothing about a codec: ask
`VideoDecoder.isConfigSupported` for the exact codec string on the
visitor's device. For Safari use H.264 (`avc1`) first; do not assume
VP9 or AV1 there [unverified]. Safari behaviour was not run here: say
so in the report unless an iPhone is held. [judgment]

Ran here (Chromium 158, VP9 `vp09.00.10.08`, 320x180, 30 frames all
keyframes made with `VideoEncoder`): `isConfigSupported` was true for
VP9 and for `avc1.640028`; decoding chunks in the order 20, 3, 27, 3,
11 returned the right frame each time (the red level matched the
frame number) at 1 to 5 ms each. Not run: a demuxed `.mp4`, Safari,
a phone.

## Fallback

1. No `VideoDecoder`, or `isConfigSupported` false, or Save-Data:
   use the seek loop in the scroll sequence page (video element).
2. Where `<video>` seeking is also poor: the WebP or AVIF frame
   sets in the same page.
3. Reduced motion: the three stills, and the script never loads.

Decide by `isConfigSupported`, not on the user-agent string. [judgment]

## Weight and memory

The file is the all-keyframe clip (about 2.1 MB for the 150-frame
film in the scroll sequence page), one request. Decoded frames are
closed at once, so memory stays at about one frame, against the
hundreds of megabytes a bitmap cache needs. Cap the pixel ratio at
2 and size the canvas to the pinned box, not the file.

## Phone and right to left

Own, smaller clip for phones (the `phone` set). The film has no
direction, so Arabic changes only the copy beats, not the scrub. Keep
copy and progress on the same `p`.

## Sources

[S41123] compat data. [S41133] `VideoDecoder`. [S41134] mp4box.js.
