# Questions (judging a film of a page): quality-reviewer

Answer from the pack alone. Each shows the expected answer and file.

### QW1
Which website-sheet lines may a page film feed, and which come only
from the meters?

Expected answer: lines 2 to 6, 9 and 10 (craft, motion, 3D or depth,
type, detail, Arabic, mobile). Lines 7 and 8 (performance,
accessibility) come from the meters; responsiveness is measured from
real interactions and never scored from a film [S40906].
File: `review-a-page-film.md`

### QW2
A seeing model reads the film at its default rate. What can it miss, and
what do you do?

Expected answer: it samples one frame a second [S40902], so a flash, a
jump or a half-second pop can fall between frames. Ask for a higher rate
on the motion clip only (the start and end are settable); a static scan
stays at one frame a second.
File: `review-a-page-film.md`

### QW3
The model says the Arabic headline is clipped at 00:41. What makes the
finding count?

Expected answer: it needs the time and the words it read off the screen,
and a frame pulled at that time by the viewer must show it. Without a
checked frame it is struck and the strike is counted; the verdict says
"model read, frame checked", never "watched".
File: `review-a-page-film.md`

### QW4
How many films does one build round need, and why shoot at a set size?

Expected answer: four at least: phone and laptop, English and Arabic,
plus one with reduced motion asked for [S40907]. A Playwright recording
defaults to the viewport scaled to fit 800 by 800 [S40903], so a phone's
small type and Arabic dots can be lost; set the size to the viewport.
File: `review-a-page-film.md`

### QW5
Two builds are compared by the model on film. How do you keep position
bias out?

Expected answer: run both orders and keep only the findings that hold
in both; model judges can favour the first item, the longer answer and
their own family's writing [S40904]. Calibrate the judge first on a
clean film and a film with a seeded fault.
File: `review-a-page-film.md`

### QW6
A banner moves by itself for twelve seconds beside the page's text.
What row do you write?

Expected answer: moving content that starts automatically, lasts over
five seconds and sits beside other content needs a way to pause, stop or
hide it [S40905]; write the row from the film and the page together.
File: `review-a-page-film.md`
