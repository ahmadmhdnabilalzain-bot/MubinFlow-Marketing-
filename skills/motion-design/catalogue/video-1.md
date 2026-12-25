# Video motion for posts and ads (1)

Techniques 76 to 81 of the [catalogue](index.md): Remotion, HyperFrames,
Lottie and FFmpeg pieces.

Verified: 2026-12-13
Vendor reads, 2026-12-14: [vendor-reads.md](vendor-reads.md).

Remotion is not used: its snippets here show timing only; build them in
HyperFrames.

When you need one of these, read from its line:
- logo wipe reveal: line 20
- lower third slide: line 53
- before and after wipe: line 89
- end card button pulse: line 124
- kinetic headline on beats: line 156
- caption with word highlight: line 191

## 76. Logo wipe reveal

- Looks: A mark opens from its start edge, scales 0.9 to 1, then settles.
- Fits: Opening or closing sting of a 6 to 15 s social post.
- Not for: A guarded logo that must not be cropped or redrawn.
- Near alternative: a fade and settle, when the mark has fine detail. [judgment]
- Numbers: Duration 600 to 1200 ms (default 900); easing out-expo
  cubic-bezier(.16,1,.3,1). That is 18 to 36 frames at 30 fps.
  [judgment][S917]
- Reduced motion: A video cannot read the setting: on a page show the end
  frame as a poster and play on a tap. [S903][S904]
- Phone cost: Render 1080 by 1920 at 30 fps; H.264 under 4 MB for a sting.
  [judgment]
- RTL: Place the lock-up for the reading direction; Arabic reads right to
  left.
- Checked: 2026-12-13: hyperframes lint (0 error(s), 1 warning(s)); snapshots
  at 0.5, 1.2, 2.5 s read.
- Tool: HyperFrames; terms and options in [S912].

```css
#mark{width:360px;height:360px;border-radius:50%;
background:#e8b04a;clip-path:inset(0 100% 0 0)}
```
```html
<div id="c1" class="clip full" data-start="0" data-duration="3"
data-track-index="0"><div id="mark"></div></div>
```
```js
tl.add("#mark",{clipPath:["inset(0 100% 0 0)","inset(0 0% 0 0)"],
duration:700,ease:"outExpo"},200)
.add("#mark",{scale:[0.9,1],duration:900,ease:"outExpo"},200);
```

## 77. Lower third slide

- Looks: A bar slides in from the start edge, the name fades, both leave in 70
  per cent of the time.
- Fits: Names, titles and prices over footage; every episode the same.
- Not for: Over the platform caption zone (see platform-specs).
- Near alternative: a fade-in of the strap, when motion would distract.
  [judgment]
- Numbers: Duration 300 to 500 ms (default 400); easing out-quart
  cubic-bezier(.25,1,.5,1). That is 9 to 15 frames at 30 fps. [judgment][S917]
- Reduced motion: Cut in and out with no slide; hold 3 s. On a page, use a
  still. [S903][S904]
- Phone cost: Keep it in the safe zone: 250 px above the bottom, 60 px sides.
  [judgment]
- RTL: Place the lock-up for the reading direction; Arabic reads right to
  left.
- Checked: 2026-12-13: hyperframes lint (0 error(s), 1 warning(s)); snapshots
  at 0.4, 1.5, 3.7 s read.
- Tool: HyperFrames; terms and options in [S912].

```css
#bar{position:absolute;left:60px;top:1330px;width:760px;
height:150px;background:#e8b04a;transform:translateX(-120%);
display:flex;align-items:center;padding-left:40px;color:#12161b;
font:700 56px system-ui}
```
```html
<div id="c1" class="clip full" data-start="0" data-duration="4"
data-track-index="0"><div id="bar">Chef Amal</div></div>
```
```js
tl.add("#bar",{translateX:["-120%","0%"],duration:400,
ease:"outQuart"},200)
.add("#bar",{translateX:["0%","-120%"],duration:300,ease:"inQuad"},3300);
```

## 78. Before and after wipe

- Looks: A divider sweeps across and reveals the after state under the before.
- Fits: Renovations, detailing, grooming, edits of a photo.
- Not for: Claims the footage cannot support; label it.
- Near alternative: two stills side by side, or a slider with a visible handle.
  [judgment]
- Numbers: Duration 1000 to 1800 ms (default 1400); easing in-out
  cubic-bezier(.65,0,.35,1). That is 30 to 54 frames at 30 fps.
  [judgment][S917]
- Reduced motion: Show the two stills side by side; no sweep on a page.
  [S903][S904]
- Phone cost: clip-path on one layer; 1.4 s sweep, 0.6 s hold each side.
  [judgment]
- RTL: Place the lock-up for the reading direction; Arabic reads right to
  left.
- Checked: 2026-12-13: hyperframes lint (0 error(s), 1 warning(s)); snapshots
  at 0.5, 1.4, 3.5 s read.
- Tool: HyperFrames; terms and options in [S912].

```css
.pn{position:absolute;inset:0;display:grid;place-items:center;
font:800 120px system-ui}#b{background:#46505a}#a{background:#2f9e6b;
clip-path:inset(0 100% 0 0)}
```
```html
<div id="c1" class="clip full" data-start="0" data-duration="4"
data-track-index="0"><div id="b" class="pn">BEFORE</div>
<div id="a" class="pn">AFTER</div></div>
```
```js
tl.add("#a",{clipPath:["inset(0 100% 0 0)","inset(0 0% 0 0)"],
duration:1400,ease:"inOutQuad"},600);
```

## 79. End card button pulse

- Looks: The call to action settles, then pulses twice by 4 per cent.
- Fits: Last 2 s of an ad, with the phone number or booking line.
- Not for: Endless loops (a renderer rejects them); more than two pulses.
- Near alternative: a static button with a clear label. [judgment]
- Numbers: Duration 400 to 900 ms (default 600); easing in-out
  cubic-bezier(.65,0,.35,1). That is 12 to 27 frames at 30 fps.
  [judgment][S917]
- Reduced motion: Hold the card still for 2 s with no pulse; the page keeps it
  still. [S903][S904]
- Phone cost: Two explicit pulses as keyframes, not repeat -1. [judgment]
- RTL: Place the lock-up for the reading direction; Arabic reads right to
  left.
- Checked: 2026-12-13: hyperframes lint (0 error(s), 1 warning(s)); snapshots
  at 0.4, 1.2, 2.6 s read.
- Tool: HyperFrames; terms and options in [S912].

```css
#cta{padding:48px 96px;border-radius:120px;background:#e8b04a;
color:#12161b;font:800 72px system-ui}
```
```html
<div id="c1" class="clip full" data-start="0" data-duration="3"
data-track-index="0"><div id="cta">Book today</div></div>
```
```js
tl.add("#cta",{opacity:[0,1],translateY:[40,0],duration:500,
ease:"outExpo"},100)
.add("#cta",{scale:[1,1.04,1,1.04,1],duration:1200,ease:"inOutSine"},900);
```

## 80. Kinetic headline on beats

- Looks: One word at a time lands on a 12-frame beat, each scales in over 6
  frames.
- Fits: Hook lines of 4 to 6 words in the first 2 s of a reel.
- Not for: Arabic split by letter; fewer than 9 frames a word (unreadable).
- Near alternative: a hold on one headline, when the beat is slow. [judgment]
- Numbers: Duration 200 to 400 ms (default 300); easing out-expo
  cubic-bezier(.16,1,.3,1). That is 6 to 12 frames at 30 fps. [judgment][S917]
- Reduced motion: A video cannot read the setting: on a page show the end
  frame as a poster and play on a tap. [S903][S904]
- Phone cost: Words 120 px or larger; 30 fps; two lines at most. [judgment]
- RTL: Place the lock-up for the reading direction; Arabic reads right to
  left.
- Checked: 2026-12-13: remotion stills at frames 8, 30, 60 rendered at 540 by
  960 and read.
- Tool: Remotion; terms and options in [S910] and [S926].

```jsx
const WORDS = ['Taste','the','new','menu'];
const Main = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background:'#12161b',color:'#f4f1ea',
    alignItems:'center',justifyContent:'center',font:'800 96px sans-serif'}}>
    <div style={{display:'flex',gap:20,flexWrap:'wrap',width:460}}>
    {WORDS.map((w, i) => {
      const t = interpolate(f, [i*12, i*12+6], [0, 1],
        {extrapolateLeft:'clamp', extrapolateRight:'clamp',
         easing: Easing.bezier(.16, 1, .3, 1)});
      return <span key={w} style={{opacity:t,
        transform:`translateY(${(1-t)*30}px) scale(${.9+.1*t})`}}>{w}</span>;
    })}</div></AbsoluteFill>;
};
```

## 81. Caption with word highlight

- Looks: A caption line stays still while the spoken word lights up.
- Fits: Talking and voice-over clips; many viewers watch muted
  [judgment].
- Not for: Moving the line itself; Arabic captions need the RTL word order.
- Near alternative: a plain caption with the word colour only. [judgment]
- Numbers: Duration 100 to 200 ms (default 150); easing linear. That is 3 to 6
  frames at 30 fps. [judgment][S917]
- Reduced motion: The highlight is a colour change only, so the clip needs no
  variant. [S903][S904]
- Phone cost: Within the caption zone; 8 to 12 words a line at most.
  [judgment]
- RTL: Place the lock-up for the reading direction; Arabic reads right to
  left.
- Checked: 2026-12-13: remotion stills at frames 10, 40, 70 rendered at 540 by
  960 and read.
- Tool: Remotion; terms and options in [S910] and [S926].

```jsx
const CAP = [['Fresh',0],['bread',18],['every',36],['morning',54]];
const Main = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{background:'#12161b',alignItems:'center',
    justifyContent:'center'}}>
    <div style={{font:'800 80px sans-serif',display:'flex',gap:16,
      flexWrap:'wrap',width:460,justifyContent:'center'}}>
    {CAP.map(([w, s], i) => {
      const next = CAP[i+1] ? CAP[i+1][1] : 90;
      const on = f >= s && f < next;
      return <span key={w} style={{padding:'0 10px',borderRadius:12,
        color: on ? '#12161b' : '#f4f1ea',
        background: on ? '#e8b04a' : 'transparent'}}>{w}</span>;
    })}</div></AbsoluteFill>;
};
```
