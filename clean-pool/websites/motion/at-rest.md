# Movement: alive at rest

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

## M13. One slow loop while nothing is touched

When: the first screen, and any scene the visitor may stop on. B25
fails a page that only sits still; M1 allows "one slow loop"; C73 bans
bounce, spin and pulse. This is the loop that satisfies all three.

1. One loop a screen, with a cause the subject has: light crossing,
   water, steam, cloth, a slow breath of the camera. Never the logo,
   never a button.
2. Slow: a light pass every 6 s or longer; a drift of 3 per cent over
   24 s. If the eye is pulled to it, it is too fast.
3. The words are readable from the first frame; the loop never gates
   them and never covers the action.
4. It stops while the visitor scrolls or holds something (M1.2).
```css
.pass::after{content:"";position:absolute;inset:-10% auto -10% 0;
  width:18%;pointer-events:none;mix-blend-mode:soft-light;
  background:linear-gradient(90deg,transparent,#fff,transparent);
  transform:translateX(-120%) skewX(-8deg);
  animation:pass 6s cubic-bezier(.4,0,.2,1) infinite}
@keyframes pass{0%{transform:translateX(-120%) skewX(-8deg)}
  15%,100%{transform:translateX(680%) skewX(-8deg)}}
.drift{animation:drift 24s ease-in-out infinite alternate}
@keyframes drift{to{transform:scale(1.03)}}
@media (prefers-reduced-motion:reduce){
  .pass::after{display:none}.drift{animation:none}}
```
The element with `.pass` is placed relatively and clips what leaves it. The band
crosses in 0.9 s and rests 5.1 s.
The band lights a real picture; it is not a drawn thing (B14).
Phone: the same loop, or the drift alone. Reduced motion: the still.
Measured: pass 6 s and drift 24 s running, headline opacity 1
throughout; under reduced motion both off and the words shown.
Case: m2-clinic's light bar every 6 s; igloo-inc; hanwha-ocean's water;
vibrant-wellness. Marked down for a still first screen: good-meat,
seed, kombu, sea-shepherd-no-fishing-net.
