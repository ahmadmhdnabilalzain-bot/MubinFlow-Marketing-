# Movement: alive at rest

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
.pass{position:relative;overflow:hidden}
.pass::after{content:"";position:absolute;inset:-20% auto -20% -40%;
  width:30%;transform:skewX(-12deg);mix-blend-mode:soft-light;
  background:linear-gradient(90deg,transparent,rgb(255 255 255/.5),
  transparent);animation:pass 6s linear infinite;pointer-events:none}
@keyframes pass{to{left:120%}}
.drift{animation:drift 24s ease-in-out infinite alternate}
@keyframes drift{to{transform:scale(1.03)}}
@media (prefers-reduced-motion:reduce){
  .pass::after{display:none}.drift{animation:none}}
```
The band lights a real picture; it is not a drawn thing (B14).
Phone: the same loop, or the drift alone. Reduced motion: the still.
Measured: pass 6 s and drift 24 s running, headline opacity 1
throughout; under reduced motion both off and the words shown.
Case: m2-clinic's light bar every 6 s; igloo-inc; hanwha-ocean's water;
vibrant-wellness. Marked down for a still first screen: good-meat,
seed, kombu, sea-shepherd-no-fishing-net.
