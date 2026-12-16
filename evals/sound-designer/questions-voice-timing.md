# Sound designer: voice-led timing

### Q1
A film cut to an English voice now takes an Arabic voice. What does the
re-timer need besides the new voice?

Expected: each scene and caption clip anchored to a script line (the
`anchors` map), each sound event that belongs to a scene carrying its
`line`, and a start and end in seconds for every line.

File: frameworks/voice-led-timing.md

### Q2
How long may a scene hold the picture, and what happens outside it?

Expected: 1 s to 8 s. Outside it the re-timer refuses, names the line
and changes nothing.

File: frameworks/voice-led-timing.md

### Q3
Line 2 of an Arabic take is 0.7 s long. What do you do?

Expected: do not shorten the hold limit; merge the line with the next
one in the script or ask for a slower read.

File: frameworks/voice-led-timing.md

### Q4
A line's voice runs 9.5 s on one picture. What is the fix?

Expected: add a second scene on the same line, both anchored to it, so
they share the line's window in proportion.

File: frameworks/voice-led-timing.md

### Q5
A hit sat halfway through a scene. After re-timing, where does it land?

Expected: halfway through the new scene: sound events keep their place
inside the scene in proportion.

File: frameworks/voice-led-timing.md

### Q6
Which timed items does the re-timer not move, and what do you do?

Expected: camera moves and finish steps carry no anchor; the report
names them and a person re-times them against the new scenes.

File: frameworks/voice-led-timing.md

### Q7
How close should a cut land on the first word of its line?

Expected: within one frame (0.033 s at 30 fps).

File: frameworks/voice-led-timing.md

### Q8
The voice only got 3 per cent faster. Re-time the film?

Expected: no; under 4 per cent nudge in the edit. Over 8 per cent the
voice is wrong, not the picture.

File: frameworks/voice-led-timing.md
