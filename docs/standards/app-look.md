# The app's new look: how the owner's list is used

The owner's words stand whole in `app-look-owner.md` (`LEDGER.md` 5cg).
This page turns each point into something that can be built and checked.
Where it differs from `app-design.md`, this page wins for new work: its
principle 2 (no depth) and its look are what is being left behind (5cf).

"First" is held by the new client home. "All" waits for the work on the
whole app. "Tried" is made as one sample and kept only if he likes it.

## Movement

- **Springs** (first). Things that move in place use a spring; stiffness 100
  to 300, damping set so nothing bounces twice; a new action takes over
  mid-way.
- **Time** (first). An answer to a press or hover: 150 to 300 ms. Nothing over
  400.
- **Same thing, larger** (first). A pressed picture or card grows into its own
  page and goes back the same way.
- **Cascade** (first). Cards arrive 25 ms apart, from the reading corner: left
  in English, right in Arabic.
- **Direction** (all). Forward leaves one way by 20 px, back reverses it;
  mirrored in Arabic.
- **Scroll** (first). Native scroll timelines; a still where a browser has
  none.
- **What may move** (first). `transform`, `opacity`, `clip-path`; `filter`
  only on small parts.
- **Frame rate** (first). Movement counted in time, never frames; right at 60
  and 120 Hz.
- **Drag** (all). Weight, a soft stretch at the end, snap back by the speed of
  the hand.
- **Pull** (first). A main button leans 4 to 8 px to the pointer; never on a
  phone.

## Surface and depth

- **Hairlines** (first). 0.5 px at 8 per cent light with a lit top edge; 1 px
  on screens that cannot draw a half.
- **Light by the pointer** (first). Only the edge nearest the pointer lights.
- **Glass** (first). Blur with a tint, behind text that stays readable; few at
  a time.
- **Shadow** (first). Two or three soft tinted layers; no hard black shadow.
- **Grain** (first). 2 to 3 per cent, still, over gradients so none shows
  bands.
- **Corners** (first). Continuous curve where the browser can; plain radius
  elsewhere.
- **Unequal grid** (first). Cards of different sizes by weight, second actions
  kept until asked for.
- **Dark ground** (first). #0A0C10 to #12151C; text #EDEDEF at 92 per cent;
  quiet text #8A8F98.
- **Live light** (tried). Shaders make light, glass, grain and slow gradients.
  They never draw an object, a place or a picture (5bd).
- **Real bending glass, a ground that answers live activity** (tried). One
  sample each, measured on an ordinary laptop and phone.
- **Icons that react** (all). Drawn by a designer's tool, not typed as code.

Coloured blobs as filler stay refused (`ui-bans-2.md`); light has a source.

## Type and figures

- **Figures** (first). Every digit the same width; a changed figure rolls
  digit by digit.
- **Large text** (first). Tracking -0.03 to -0.04 em, line height 1.05 to 1.1
  in English.
- **Small labels** (first). Tracking +0.08 em in English.
- **Arabic** (first). IBM Plex Sans Arabic beside Inter, sized to match by
  eye; tracking always 0, since spacing breaks joined letters.
- **Sides** (first). Only `inline-start` and `inline-end`; never `left` or
  `right`.

## Use

- **At once** (first). A change shows before the server answers and goes back,
  with its reason, if it fails. Never for a payment, an approval or a message
  to a customer: those say "sending", then "sent".
- **Loaded ahead** (first). A page starts to load as the pointer nears its
  link.
- **Waiting** (first). The exact shape of what comes, one slow sweep of light;
  no wheel.
- **Find anything** (all). One bar, Cmd or Ctrl and K, that opens pages and
  starts tasks.
- **Help in place** (all). The answer appears where the person works, as text
  to accept or a next step to press; the chat stays for talking.
- **Small tools** (all). A long form becomes the one question needed now, then
  goes.
- **Bridges** (all). Two pages used together often are offered side by side;
  the person can say no.
- **Zoom out** (tried). One large view of all work, closer down to one piece.
- **Data kept near** (all). Pages already seen open at once from what is kept,
  then refresh. A full local copy of the data is chosen only if this is not
  fast enough: it is a new package and a rebuild of the data layer.
- **Sound** (tried). Made in the browser, very quiet, off until the person
  turns it on, placed left or right as the thing moves.
- **Touch** (tried). A short tick on phones that allow it; iPhones' browser
  does not, so it never carries meaning.

## Always

Movement stops for those who ask for less. Keyboard works everywhere. Text
keeps its contrast on glass. Checked in a real browser at 1440, 1280 and an
ordinary phone, English and Arabic, with the frame rate written down.
