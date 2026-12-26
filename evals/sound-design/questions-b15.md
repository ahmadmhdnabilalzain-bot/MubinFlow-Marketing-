# Film editor: loudness and QC tolerance (B15)

### Q1
What must a UAE channel's loudness number come from?

Expected: the channel's or platform's own specification on the day, or
"not confirmed"; never a figure from memory.

File: frameworks/levels-ducking-and-bands.md

### Q2
A 30 s feed video mix measures -17 LUFS integrated. Does it pass our working
target?

Expected: no; the target is -14 LUFS with 2 LU either side, so it is 3 LU
under; raise it with true peak at -1 dBTP or lower. It is our product's choice,
never "the platform's requirement".

File: frameworks/platform-loudness-and-sound-off.md

### Q3
A supplier's report gives -27 LUFS, dialogue-gated. Is that -27 integrated?

Expected: no; the gate changes the number; never carry it to another delivery.

File: frameworks/levels-ducking-and-bands.md
