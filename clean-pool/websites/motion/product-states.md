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

## Two names, and the button (any two, any trade)
- Never two names, or halves of two, on screen at once: the old name is
  gone (opacity 0, moved up) by 45 per cent of the move; the next starts
  after 55. Small lines fade the same way.
- A button never changes in halves: swap the whole button at the half.
- A header that changes colour is one band and changes whole.
```js
// u: how far past screen k we are; 0 at rest on it, -1 one screen before
el.style.opacity=Math.max(0,1-Math.abs(u)/.45);
button.style.visibility=u>-.5&&u<=.5?'visible':'hidden';
```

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
