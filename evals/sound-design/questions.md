# Questions: sound-designer, sound craft depth (1 of 2)

Answer from the pack alone. Each shows the expected answer and file.
"(expert)" marks the deepest third; "(selection)" asks which approach.

### Q1
How is an ADR line cued, and how long may one loop be?

Expected: three beeps one second apart, the last one second before the
first word; loops of four to six seconds, long lines broken up.

File: library/sound-craft/adr-session.md

### Q2 (expert)
Why is ADR recorded dry and close, and what is done afterwards?

Expected: a room recorded in cannot be removed; the original room is
put back on the clean line, with the floor matched.

File: library/sound-craft/adr-session.md

### Q3
How is the offset of an ADR line found, and what did the run read?

Expected: cross-correlate the amplitude envelopes of guide and ADR;
118 ms read 118.0 ms, 2.83 frames at 24 fps; grade A is within 3 frames.

File: library/sound-craft/adr-session.md

### Q4
By how much may the floors of ADR and the scene differ?

Expected: within 3 dB; lay the scene's room tone under the ADR.

File: library/sound-craft/adr-session.md

### Q5
In what order is a dialogue premix built?

Expected: edit and fades, clip gain, tone, room and noise match,
dynamics, then print the stem; no limiter on the premix.

File: library/sound-craft/dialogue-premix.md

### Q6 (expert)
Five lines spread over 11.0 LU: what did a leveller and clip gain do?

Expected: dynaudnorm 3.2 LU, speechnorm 5.3 LU with a -0.4 dBFS peak,
clip gain 0.0 LU; levellers lift the room noise in pauses.

File: library/sound-craft/dialogue-premix.md

### Q7
What is the three-number match for two sources that must sound alike?

Expected: loudness within 1 LU; spectrum within 3 dB from 200 Hz to
6 kHz; floors within 3 dB and tail RT60 within 0.1 s.

File: library/sound-craft/dialogue-premix.md

### Q8
What is the most speech energy a repair may cost?

Expected: under 0.5 dB of speech-band energy and no lost word.

File: library/sound-craft/spectral-repair-and-restoration.md

### Q9 (expert)
With afftdn at nf=-40 on a -41.3 dB pause floor, what did nr 6, 12 and
24 remove?

Expected: 5.6, 10.4 and 15.5 dB of pause floor, with speech changing
-0.18, -0.22 and -0.23 LU. The setting is not the result: measure.

File: library/sound-craft/spectral-repair-and-restoration.md

### Q10
What did a 24 dB time-frequency mask do to a 1.2 s whistle?

Expected: read 19.3 dB lower, total energy -0.17 dB; feather the box
edges; librosa stft and istft.

File: library/sound-craft/spectral-repair-and-restoration.md

### Q11 (selection)
A room-heavy location line with no re-record possible. Notch, spectral
mask, denoiser or hand-over?

Expected: hand-over (or re-record): none of the open tools in the pack
removes reverberation reliably; a notch fits hum, a mask a whistle, a
denoiser steady hiss.

File: library/sound-craft/spectral-repair-and-restoration.md

### Q12 (expert)
Where does the carve for music under speech go, and what did it do?

Expected: a Q 0.7 bell near 2.5 kHz, -4 dB; the 2 kHz gap rose 15.4 to
19.0 dB, the 4 kHz gap 10.8 to 13.4 dB, music -1.7 LU.

File: library/sound-craft/hearing-masking-and-phase.md

### Q13
Where is the first null when two mics are 3.5 ms apart?

Expected: 1 / (2 x 3.5 ms) = about 143 Hz, then at odd multiples.

File: library/sound-craft/hearing-masking-and-phase.md

### Q14 (expert)
Why does the mean of an aphasemeter mislead on a polarity-flipped pair?

Expected: frames of silence read +1, so the mean was -0.19; the median
and lowest 5% read -1.0. Read those, not the mean.

File: library/sound-craft/hearing-masking-and-phase.md

### Q15 (selection)
A lav and a boom 1.2 m from one speaker hear the same voice. Align,
mute one, or match room?

Expected: align (offset about 3.5 ms, 168 samples at 48 kHz); over
about 30 ms or different rooms, do not align.

File: library/sound-craft/hearing-masking-and-phase.md

### Q16
Tail at the next line: RT60 0.5 s, gap 0.4 s, pre-delay 20 ms, send
-20 dB. What is it, and the limit?

Expected: -65.6 dB, fits; the limit is 25 dB under the voice.

File: library/sound-craft/mix-space-and-buses.md

### Q17 (expert)
What is the longest decay that fits a 0.4 s gap at a -6 dB send?

Expected: 60 x (0.4 - 0.02) / (25 - 6) = 1.2 s.

File: library/sound-craft/mix-space-and-buses.md

### Q18
What is a dotted eighth at 100 BPM?

Expected: 60000 / 100 x 0.75 = 450 ms.

File: library/sound-craft/mix-space-and-buses.md

### Q19 (expert)
What two traps did afir show on FFmpeg 6.1.1?

Expected: the IR was normalised, so the wet sat 37 dB under the dry
(no irnorm option in 6.1.1); and dry is an input gain, so dry=0
silences the output.

File: library/sound-craft/mix-space-and-buses.md

### Q20 (selection)
Convolution or algorithmic reverb for a scene that must sound like a
real market, and for a quick social spot?

Expected: convolution (a recorded space) for the market; algorithmic
for the spot where the space is a texture; neither on a booth VO.

File: library/sound-craft/mix-space-and-buses.md

### Q21
Where is the master limiter relative to the stems?

Expected: stems print from the buses before the master limiter; no
ducking on the master.

File: library/sound-craft/mix-space-and-buses.md

### Q22 (expert)
What loudness can gain alone reach for a voice with PLR 16.5 dB under a
-1.5 dBTP ceiling?

Expected: ceiling minus PLR, about -18 LUFS; the run's loudnorm
reached -16.6 LUFS only with its limiter.

File: library/sound-craft/mastering-chain.md

### Q23
By how much did a lossy encode raise the true peak?

Expected: +0.4 dB at 128 kbps stereo, +1.7 dB at 64 kbps mono; leave 1
to 2 dB under the ceiling.

File: library/sound-craft/mastering-chain.md

### Q24 (selection)
A 30 s social film measures -19.4 LUFS and -3.1 dBTP (PLR 16.3) and must
hit -14 LUFS under a -2 dBTP ceiling: gain, limiter, or compress first?

Expected: gain +5.4 dB would put the peak at +2.3 dBTP; compress about
2 dB then limit to -2 dBTP; louder than the target buys nothing.

File: library/sound-craft/mastering-chain.md
