# Video motion for posts and ads (2)

Techniques 82 to 87 of the [catalogue](index.md): Remotion, HyperFrames,
Lottie and FFmpeg pieces.

Verified: 2026-12-13
Vendor reads, 2026-12-14: [vendor-reads.md](vendor-reads.md).

Remotion is not used: its snippets here show timing only; build them in
HyperFrames.

When you need one of these, read from its line:
- price pop with spring: line 20
- stat count card: line 49
- ken burns push-in: line 80
- slide transition between clips: line 104
- seamless looping gradient: line 128
- lottie pop-in on view: line 151

## 82. Price pop with spring

- Looks: A price scales from 0 with one small overshoot and rests.
- Fits: Offer frames; one price per frame.
- Not for: More than one overshoot; a pop on every element.
- Near alternative: a fade with no overshoot, for finance or health. [judgment]
- Numbers: Duration 350 to 700 ms (default 500); easing spring. That is 11 to
  21 frames at 30 fps. [judgment][S917]
- Reduced motion: Show the price at rest on a page; the video needs no
  variant. [S903][S904]
- Phone cost: Damping 12, mass 0.6 peaks at 1.02 on frame 12; within 1 per
  cent from frame 16. [judgment]
- RTL: Place the lock-up for the reading direction; Arabic reads right to
  left.
- Checked: 2026-12-13: remotion stills at frames 4, 10, 40 rendered at 540 by
  960 and read.
- Tool: Remotion; terms and options in [S910] and [S926].

```jsx
const Main = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f, fps, config: {damping: 12, mass: .6}});
  return <AbsoluteFill style={{background:'#12161b',alignItems:'center',
    justifyContent:'center'}}>
    <div style={{transform:`scale(${s})`,font:'800 150px sans-serif',
      color:'#e8b04a'}}>AED 49</div></AbsoluteFill>;
};
```

## 83. Stat count card

- Looks: A real figure counts up with a fast start and a soft stop.
- Fits: A result slide in an ad or recap: orders, years, rating.
- Not for: A figure the client cannot prove; round numbers made up.
- Near alternative: the figure set still, with a short fade. [judgment]
- Numbers: Duration 800 to 1800 ms (default 1200); easing out-expo
  cubic-bezier(.16,1,.3,1). That is 24 to 54 frames at 30 fps.
  [judgment][S917]
- Reduced motion: Show the final figure at rest as a poster frame.
  [S903][S904]
- Phone cost: Tabular figures so the width does not shake. [judgment]
- RTL: Place the lock-up for the reading direction; Arabic reads right to
  left.
- Checked: 2026-12-13: remotion stills at frames 6, 20, 60 rendered at 540 by
  960 and read.
- Tool: Remotion; terms and options in [S910] and [S926].

```jsx
const Main = () => {
  const f = useCurrentFrame();
  const n = Math.round(interpolate(f, [0, 36], [0, 1250],
    {extrapolateRight:'clamp', easing: Easing.bezier(.16, 1, .3, 1)}));
  return <AbsoluteFill style={{background:'#12161b',color:'#f4f1ea',
    alignItems:'center',justifyContent:'center'}}>
    <div style={{font:'800 170px sans-serif',
      fontVariantNumeric:'tabular-nums'}}>{n.toLocaleString('en')}</div>
    <div style={{font:'600 44px sans-serif',color:'#e8b04a'}}>orders</div>
    </AbsoluteFill>;
};
```

## 84. Ken Burns push-in

- Looks: A still pushes in 12 per cent over 5 s with no jitter.
- Fits: Photo posts turned into video; menu and property stills.
- Not for: Low-resolution stills (it magnifies them); pushes over 20 per cent.
- Near alternative: a hold on a still, or a 4 per cent scale drift only.
  [judgment]
- Numbers: Duration 3000 to 8000 ms (default 5000); easing linear. That is 90
  to 240 frames at 30 fps. [judgment][S917][S911]
- Reduced motion: Use the still as the poster; play the push only on a tap.
  [S903][S904]
- Phone cost: Upscale 2x before zoompan or the crop snaps to whole pixels.
  [unverified]
- RTL: Place the lock-up for the reading direction; Arabic reads right to
  left.
- Checked: 2026-12-13: ffmpeg 6.1.1 wrote 150 frames at 1080x1920; middle
  frame read.
- Tool: FFmpeg; terms and options in [S911].

```sh
ffmpeg -y -f lavfi -i testsrc2=s=1080x1920 -frames:v 1 s.png
ffmpeg -y -loop 1 -i s.png -vf "scale=2160:3840,
zoompan=z='min(1+0.12*on/150,1.12)':x='iw/2-(iw/zoom/2)':
y='ih/2-(ih/zoom/2)':d=150:s=1080x1920:fps=30" -t 5 -pix_fmt yuv420p kb.mp4
```

## 85. Slide transition between clips

- Looks: The next clip pushes the last one out in 0.4 s.
- Fits: Joining two shots of a menu or a car walk-round.
- Not for: Every cut; use one transition style per piece.
- Near alternative: a cut, or a 9-frame dissolve at a chapter. [judgment]
- Numbers: Duration 250 to 600 ms (default 400); easing linear. That is 8 to
  18 frames at 30 fps. [judgment][S917][S911]
- Reduced motion: Cut between clips; the slide is optional polish.
  [S903][S904]
- Phone cost: xfade offset = first clip length minus transition length.
  [judgment]
- RTL: Place the lock-up for the reading direction; Arabic reads right to
  left.
- Checked: 2026-12-13: ffmpeg 6.1.1 wrote 168 frames at 1080x1920; middle
  frame read.
- Tool: FFmpeg; terms and options in [S911].

```sh
ffmpeg -y -f lavfi -i testsrc2=s=1080x1920:d=3:r=30 \
-f lavfi -i color=c=0xc4572e:s=1080x1920:d=3:r=30 -filter_complex \
"[0][1]xfade=transition=slideleft:duration=0.4:offset=2.6,format=yuv420p" \
xf.mp4
```

## 86. Seamless looping gradient

- Looks: A slow colour field whose last frame leads into its first.
- Fits: A moving ground under type for a story or a screen loop.
- Not for: Banding on phones: add dither noise (noise=alls=4).
- Near alternative: a static gradient, when the loop cannot be seamless.
  [judgment]
- Numbers: Duration 4000 to 10000 ms (default 6000); easing linear. That is
  120 to 300 frames at 30 fps. [judgment][S917][S911]
- Reduced motion: Use the first frame as a still background on a page.
  [S903][S904]
- Phone cost: Make the phase a whole number of cycles over the duration.
  [judgment]
- RTL: Place the lock-up for the reading direction; Arabic reads right to
  left.
- Checked: 2026-12-13 at 24 fps: ffmpeg 6.1.1 wrote 96 frames at 360x640;
  first and last frames identical (loop closes). Render at 30 or more.
- Tool: FFmpeg; terms and options in [S911].

```sh
ffmpeg -y -f lavfi -i color=c=black:s=360x640:d=4:r=30 -vf \
"geq=r='60+40*sin(2*PI*(X/W+T/4))':g='50+30*sin(2*PI*(Y/H+T/4))':
b='90+50*sin(2*PI*(X/W+Y/H+T/4))',noise=alls=4,format=yuv420p" lp.mp4
```

## 87. Lottie pop-in on view

- Looks: A small vector badge scales in once when it reaches the screen.
- Fits: Icons, badges and success marks under 30 KB.
- Not for: Hero animations over 250 KB (use video).
- Near alternative: a CSS fade-in, when the file is over 100 KB or the page is
  light. [judgment]
- Numbers: Duration 400 to 800 ms (default 600); easing out-expo
  cubic-bezier(.16,1,.3,1). That is 12 to 24 frames at 30 fps.
  [judgment][S917][S925]
- Reduced motion: Go to the last frame, do not play. [S903][S904]
- Phone cost: lottie-web light build; play once; destroy when done. [judgment]
- RTL: Place the lock-up for the reading direction; Arabic reads right to
  left.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.
- Tool: Lottie; terms and options in [S925].

```html
<div id="lt" style="width:160px;height:160px"></div>
```
```js
const data={"v":"5.7.0","fr":30,"ip":0,"op":30,"w":100,"h":100,"layers":[
{"ty":4,"ind":1,"ip":0,"op":30,"st":0,"ks":{"o":{"a":0,"k":100},
"p":{"a":0,"k":[50,50,0]},"a":{"a":0,"k":[0,0,0]},"r":{"a":0,"k":0},
"s":{"a":1,"k":[{"t":0,"s":[0,0,100],"i":{"x":[0.2],"y":[1]},
"o":{"x":[0.3],"y":[0]}},{"t":18,"s":[100,100,100]}]}},
"shapes":[{"ty":"gr","it":[{"ty":"el","p":{"a":0,"k":[0,0]},
"s":{"a":0,"k":[60,60]}},{"ty":"fl","c":{"a":0,"k":[0.91,0.69,0.29,1]},
"o":{"a":0,"k":100}},{"ty":"tr","p":{"a":0,"k":[0,0]},
"a":{"a":0,"k":[0,0]},"s":{"a":0,"k":[100,100]},"r":{"a":0,"k":0},
"o":{"a":0,"k":100}}]}]}]};
const red=matchMedia('(prefers-reduced-motion:reduce)').matches;
const a=lottie.loadAnimation({container:lt,renderer:'svg',loop:false,
autoplay:false,animationData:data});
window.__seek=p=>a.goToAndStop(Math.round(p*29),true);
a.addEventListener('DOMLoaded',()=>{if(red)a.goToAndStop(29,true);
else a.play()});
```
