# Scenarios, continued

Scenarios 6 to 11. Same rules as `scenarios.md`.

## Scenario 6: choosing code or generation for a shot

Task: decide how each element is made and write what goes on the sheet.

Client: Rimal Roastery. 1:1 hero loop, 6 seconds, for a feed. The
founder wants: coffee pouring into a cup, golden steam over the cup, a
warm textured background, the logo and the line "Fresh, roasted
Monday" with the price "AED 138". Assets held: a cup photograph, a
bag photograph, the logo file. No footage of pouring exists. The
founder says: "Just use AI video for the whole thing."

## Scenario 7: a logo reveal under a no-distortion rule

Task: write the reveal specification and its checks.

Client: Daleel Home Care, 15-second advert, 30 fps. Logo guidelines:
the mark must never be stretched, squashed, rotated or shown in
outline; clear space equals the height of the "D"; minimum width 200 px
on a 1080-pixel canvas. Files supplied: the lockup, the symbol alone
and the wordmark alone (as separate vector files). The designer wants
"an elastic bounce, like a spring". The sting must fit the end of the
piece and a sound hit is planned.

## Scenario 8: restraint for a serious brand

Task: say what the motion plan is and answer the partner.

Client: Tharwa Advisory. 16:9 explainer, 45 seconds, "Corporate tax
deadlines". Content: five scenes; a table of three deadlines (dates and
amounts); a legal line "Guidance only, not advice; dates correct at
publication"; the partner's face on a lower third. The partner writes:
"It's flat. Count every figure up, add whooshes and a glitch
transition, and make the title bounce." The brand sheet gives no motion
level.

## Scenario 9: a key with a fringe

Task: diagnose from the data and plan the repair.

Client: Daleel Home Care. A technician on a green screen, 7 seconds, to
be placed over an office background. File data: H.264, 8-bit, 4:2:0,
1080p, 25 fps. Measures from sampled frames and the matte:
- Edge strip, 1 to 3 px outside the matte: green exceeds max(red,
  blue) by 14 levels at the shoulders; luminance of the strip differs
  from the new background by 11 per cent.
- Core: 3.1 per cent of core pixels under alpha 0.98 at the cap logo.
- Matte area change between frames: under 2 per cent except frames 40 to
  95, where it is 6 to 9 per cent (the technician's hair and a hand
  moving fast).
- Screen luminance: patches range from 62 to 91 on a 0 to 255 scale.
A junior suggests raising the choke to 3 px. The producer asks: "Is the
key done?"

## Scenario 10: transparency and delivery

Task: specify the deliverables and checks.

Client: Daleel Home Care. A 3-second animated name card at 30 fps.
Uses: (a) an editor will place it in a video; (b) a web page overlays
it on the client's own video; (c) a social platform post. The renderer
is distributed across chunks. The producer says: "Just export an MP4
with a black background; we'll screen it."

## Scenario 11: a clean render that looks weak

Task: from the description of the frames and measures, say what is wrong
and what to change, with numbers.

Piece: Rimal Roastery, 9:16, 1080 x 1920, 30 fps, 450 frames, English
and Arabic stacked, silent. The platform safe zone (from platform-specs)
is x 65 to 1015, y 269 to 1248. All checks run by the maker pass except
one. The frames, in words:
- f0: cream ground. A pale green oval 250 x 340 px at (540, 520), with a
  faint ring. Under it the hook "Roasted Monday." at 100 px and its Arabic
  line above, ending at y 640. The lower half of the frame is cream and
  empty. A small round mark top left. No product, no cup, no bag.
- f90, f165, f255, f330: a drum of beans, a black box, a box falling
  through a night sky, a cream door on an orange wall. In each, the
  drawing is flat colour with hard edges and no shadow, sits in the top
  60 per cent, and the lower 40 per cent is empty ground. Measured: 4 to 6
  luminance bins hold over 1 per cent of pixels.
- Type: hook 100 to 110 px; promise line 40 px; Arabic 10 per cent larger.
- f360 to f449, the end card: lockup about 430 px wide, the offer "Order
  by Sunday, 10 pm." (5 words), a link pill, and the promise "Roasted
  this week. At your door in five days." (9 words, fixed copy; the Arabic
  has 8 words). From f411 nothing moves: the frozen-frame check fails for
  38 frames.
- The real mark exists only as a drawn stand-in; no product photograph
  has been used.
