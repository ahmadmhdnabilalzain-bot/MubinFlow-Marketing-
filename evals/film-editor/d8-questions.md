# Questions: film editor, unit D8 (retime, captions, trailer, lock)

Technical questions only (4gs). Keys give the file and source. Tags:
(expert) is interviewer depth; (selection) asks which approach and why
not the others.

### D1 What are the `framerate` filter's blend range and scene default?
`interp_start` 15 and `interp_end` 240 (of 255); `scene` 8.2.
`film-editor/frameworks/speed-and-time.md` [S12700]

### D2 (expert) A 72-frame 24 fps clip is slowed 1.5 times. What did
  `framerate` and `minterpolate` (mci) give, and what do you conclude?
108 and 106 frames; `minterpolate` costs about ten times as much and
lost two frames at the end, so check its length and use it only where
a blend would ghost.
`film-editor/frameworks/speed-and-time.md` [S12700]

### D3 (selection) Steam drifting in a 4 s generated clip, and a hand
  turning a dial in another. Which retime for each, and why not the
  same for both?
Steam: `setpts` 105 to 125 per cent or a `framerate` blend, as it is
still-like. Hand: `minterpolate` mci with `vsbmc=1`; a blend ghosts
fast limbs.
`film-editor/frameworks/speed-and-time.md`

### D4 What does `atempo` do above 2, and how do you reach 3?
It skips samples rather than blending; chain two at sqrt(3).
`film-editor/frameworks/speed-and-time.md` [S12700]

### D5 What are Netflix's English line, reading-speed and duration
  limits?
42 characters a line, two lines; 20 characters a second for adults,
17 for children's; 5/6 s minimum (20 frames at 24 fps), 7 s maximum.
`film-editor/playbooks/auto-captions.md` [S12701] [S12702]

### D6 (expert) An event holds 84 characters over 3.0 s. Does it pass?
No. 84 / 3.0 = 28 characters a second, over 20; it also needs more
than two lines at 42. Split it or hold it longer.
`film-editor/playbooks/auto-captions.md` [S12701]

### D7 (selection) A founder speaks freely, no script, claims on screen.
  Which caption route, and why not forced alignment?
Route 3, transcription with word times, every line read against the
claims log. Forced alignment needs approved text; none exists.
`film-editor/playbooks/auto-captions.md`

### D8 What is a beat in frames at 96 BPM and 24 fps?
24 x 60 / 96 = 15 frames; a bar is 60.
`film-editor/frameworks/trailer-structure.md`

### D9 (expert) A trailer flashes every hit, one every 6 frames at
  24 fps. Is that acceptable?
No: 24 / 6 = 4 flashes a second, over the limit of three. Flash every
other hit, or hold the white over a third of a second.
`film-editor/frameworks/trailer-structure.md` [S6] [S30]

### D10 (selection) A 15-second social trailer with a name and a date.
  Which shape, and why not the full nine parts?
Cold open, build, title drop, short montage, date. The studio mark and
silence do not fit in 15 seconds; a plain montage has no title drop.
`film-editor/frameworks/trailer-structure.md`

### D11 After lock, a client wants one shot swapped for another of
  equal length and the same join. Allowed?
Yes, nothing moves. Any change of length, order or speed is a new
version.
`film-editor/frameworks/picture-lock.md`

### D12 (expert) The sound pass asks to trim four frames from picture
  "quietly". Answer, with reason.
No. A one-frame change moves every sound after it and the grade's
frame lists; make a new version and say the cost first.
`film-editor/frameworks/picture-lock.md`
