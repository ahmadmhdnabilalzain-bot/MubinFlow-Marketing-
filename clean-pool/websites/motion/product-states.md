# One product, three states: the next one waits, then takes the room

When: a client sells a few versions of one thing and the visitor compares
them. **This moves because** the version seen waiting at the edge comes to
the front, and its colour takes the room. Case: kombu 13-18 and 25-30.
Whole page: `docs/verification/clean-pool/motion-moment/` (invented
business). Look at `states-1440.jpg` and `states-390.jpg` there.

## Settle the still frame first
Each state must be a finished poster before anything moves:
- one ground colour taken from the product, one ink that reads on it;
- its name huge (our size `min(28vw,42svh)`, about 380 px at 1440 x 900),
  behind the object, which covers no more than the letters' lower third;
- the real object, cut out with its own contact shadow, about 60 per cent
  of the screen high;
- one plain line, the Arabic name, one button. Buy is on every state.

## The object
Render it in advance (`../blender/`): 13 frames from -60 to 60 degrees,
clear ground, 720 x 900, WebP with alpha. Ours: three jars, 39 files.
Fade the shadow out before the frame's edge, or a hard box shows:
```sh
ffmpeg -i in.png -vf "format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':\
a='alpha(X,Y)*clip(X/(W*0.28)\,0\,1)*clip((W-X)/(W*0.28)\,0\,1)*\
clip((H-Y)/(H*0.12)\,0\,1)'" -c:v libwebp -q:v 84 out.webp
```

## The movement (`page.js`)
1. A 320vh track with a pinned stage (`../build/scroll-scene.md` H2). The
   page's own scroll drives it, both ways (B26).
2. Each state rests for 18 per cent at both ends of its step and moves
   through the middle 64 per cent, eased.
3. A slanted edge crosses from the right. It cuts ONLY the next ground;
   no word sits inside what is clipped.
4. One canvas draws the jars over the screens: the front one turns to 60
   degrees and leaves back and up; the waiting one grows, turns to face
   and takes its place; the next peeps in at the edge.
5. Name buttons at the top jump to a state, so nobody must scroll.

## The core, taken from the page that ran
```html
<main class=track><div class=stage>
 <section class="pane first on" style="--ground:#c9861c;--ink:#2a1503">
  <h1 class=name>One</h1><p class=say>Line</p><button class=buy>Ask</button>
 </section>
 <section class=pane style="--ground:#4a1d10;--ink:#f6dfb0">...</section>
 <section class=pane style="--ground:#d8d9a8;--ink:#1f2f1c">...</section>
 <canvas></canvas>
</div></main>
```
```css
.track{height:320vh}
.stage{position:sticky;top:0;height:100svh;overflow:hidden;
  isolation:isolate}
.pane{position:absolute;inset:0;color:var(--ink)}
.pane::before{content:'';position:absolute;inset:0;z-index:0;
  background:var(--ground);clip-path:var(--cut,none)}
.name{z-index:1} canvas{z-index:2} .say,.buy{z-index:3}
.pane:not(.first){--cut:inset(0 0 0 100%)}
.pane:not(.on)>.buy{visibility:hidden}
```
(Give the first screen `first`; absolute positions are yours.)
```js
const track=document.querySelector('.track');
const panes=[...document.querySelectorAll('.pane')];
const clamp=v=>Math.min(1,Math.max(0,v)),ease=t=>t*t*(3-2*t);
function words(p,u){const on=u>-.5&&u<=.5; // see the rule below
  for(const el of p.querySelectorAll('.name,.say'))
    el.style.opacity=Math.max(0,1-Math.abs(u)/.45);
  p.classList.toggle('on',on);p.inert=!on;}
function draw(){
  const span=track.offsetHeight-innerHeight;
  const at=clamp((scrollY-track.offsetTop)/span)*2;
  const i=Math.min(1,Math.floor(at)),t=ease(clamp((at-i-.18)/.64));
  panes.forEach((p,k)=>{const shown=k<=i?1:k===i+1?t:0,x=112-shown*124;
    p.style.setProperty('--cut',shown===1?'none'
      :`polygon(${x+12}% 0,112% 0,112% 100%,${x}% 100%)`);
    words(p,i+t-k);});}        // draw the canvas object here too
addEventListener('scroll',draw,{passive:true});
addEventListener('resize',draw);draw();
```

## Where things sit (1440 x 900, then phone)
Sizes are of the frame, clear margin and all, as a share of the screen.
- front object: centre 50% across, 60% down, 84% high; phone 52%, 60%;
- waiting: centre 93% across (phone 104%), 58% of the front's size, a
  tenth of its height lower;
- leaving: to 30% off the left, 42% down, 45% of the screen high;
- lines bottom left, button bottom right, 48 and 56 px in; on a phone
  both full width, the button 24 px from the foot.
Keep the waiting and leaving object off the button: look at mid-change.
No shop yet: the button adds to a list or starts an enquiry, and says so.

## Two names, and the button (any two, any trade)
- Never two names, or halves of two, on screen at once: the old name is
  gone (opacity 0, moved up) by 45 per cent of the move; the next starts
  after 55. Small lines fade the same way.
- A button never changes in halves: swap the whole button at the half.
- A header that changes colour is one band and changes whole.
- `u` in `words()` is how far past that screen we are: 0 at rest on it.

## Press
The filled button drains to an outline in 0.25 s and says what happened;
the basket count goes up. In a real site it must reach a real basket or
enquiry (B32, `../build/enquire.md`).

## Traps we hit (all seen in a recording)
- Words clipped with their screen read as one new word ("Sid" and "mar"
  made "Sidar") and cut the button's label: put words above every ground,
  and give the screens no stacking context of their own.
- Before the script ran, the last screen flashed: clip the later screens
  in CSS from the start.
- A leaving object crossed the words: send it back and up.
- Header words split across two grounds: give the header its own.

## Reduced motion and phone
Reduced motion: three still screens, one after another, each with its own
picture. Phone: name above the jar, words and a full-width button below.

## Against the case, honestly
Taken from kombu: a colour owned by each version, the next one peeping,
one designed change, price-and-buy place on the first screen. Kombu moves
a screen per scroll step in about 2 s; ours follows the hand, about 70 per
cent of a screen of scrolling. Not as good yet: no ingredient pictures, no
price (none invented), and half way there is no name on the screen.
We compared with the case's written page only, not its pictures.

## Cost
Jars and two typefaces 1.5 MB. 390 wide with the processor slowed four
times: middle and 95th frame 17 ms, 15 of 540 over 34 ms.
