# Questions: film-editor, unit H4 (edit craft and the editing seats)

Technical questions only (4gs). Keys give the file and source. Level tags:
(expert) is interviewer depth; (selection) asks which approach and why
not the others. Files are under `skills/film-editor/library/h4/`.

### H1 120 beats a minute, 25 fps timeline: how long is a beat in frames?
12.5 frames, so a cut on every beat lands on half frames. Cut every
second beat (25 frames) or on the bar (50 frames). `montage-and-match.md`.

### H2 The same beat at 24 fps?
12 frames; the grid is whole. `montage-and-match.md`.

### H3 In drop frame timecode at 29.97, what is skipped each minute?
Frame numbers 00 and 01, not frames, except in each tenth minute. At
59.94 it is four numbers. `multicam-method.md` [S7111].

### H4 Frame 1800 at 29.97 drop frame reads what?
00:01:00;02 (frame 1799 is 00:00:59;29). Checked with ffmpeg
`drawtext` and `edit-checks.mjs tc 1800 29.97 --df`.
`multicam-method.md` [S7111].

### H5 After an hour, how far behind the clock is plain 29.97 timecode?
3.6 s: 108,000 frames take 3,603.6 s. `multicam-method.md` [S7111].

### H6 Nominal, preferred and total 10-bit ranges?
Nominal 64 to 940, preferred 20 to 984, total 4 to 1019; beyond the
preferred range is a gamut error. `grade-in-the-edit.md` [S7106].

### H7 An 8-bit luma value of 250 in a video file: class?
Gamut error: above the preferred 246, below the total 254, so it does
not clip but fails the tolerance. `edit-checks.mjs levels 8 250`.
`grade-in-the-edit.md` [S7106].

### H8 (expert) What range does signalstats report at 10 bit?
What the docs say is 0 to 255; the run returned 70 to 940 for video range
and 0 to 1023 for full range. Read the bit depth first.
`grade-in-the-edit.md` [S7107].

### H9 Resolve keys for insert, overwrite, replace and fit to fill?
F9, F10, F11 and Shift-F11. `resolve-edit-page.md` [S7100].

### H10 (expert) A 2 s clip is Fit to Fill into a 3 s gap. What happens?
It is retimed to about 67 % speed. Replace keeps the length and
position instead. `resolve-edit-page.md` [S7100].

### H11 Slip against slide?
Slip moves the picture inside a fixed clip; slide moves the clip and
changes its neighbours' lengths. `resolve-edit-page.md` [S7100].

### H12 Which Resolve trim can break sync far from the cut?
Ripple; slip, roll and slide leave the rest alone. `resolve-edit-page.md`
[S7100].

### H13 (expert) A 4K clip made a Fusion clip in an HD timeline: size?
The timeline's, HD, whatever the source; set the timeline size first.
`resolve-edit-page.md` [S7100].

### H14 (expert) Resolve's proxy resolution choices?
Original, half, quarter, eighth, sixteenth, or automatic; formats
include ProRes, DNxHR, H.264, H.265. `resolve-edit-page.md` [S7100].

### H15 Resolve's four Angle Sync methods?
In or Out points, Timecode, Sound and Marker. `multicam-method.md` [S7100].

### H16 (expert) Two files from one camera should share one angle. Which option?
Detect clips from same camera, by Camera #, Angle, Reel or Roll/Card.
`multicam-method.md` [S7100].

### H17 (expert) Can a multicam clip return to a timeline?
No: converting a compound clip or timeline is one way; convert a
copy. `multicam-method.md` [S7100].

### H18 Final Cut: two components share a subrole, then are compounded?
They merge; give each its own. `final-cut-reference.md` [S7103].

### H19 Where do Final Cut custom roles live?
In the library; they travel with clips copied between libraries.
`final-cut-reference.md` [S7103].

### H20 Final Cut keyword lines: blue and purple?
Blue is your keyword; purple is an analysis keyword. `bins-and-selects.md`
[S7104].

### H21 (expert) Final Cut proxy marks in the Info inspector?
Red triangle: no proxy; green circle: proxy ready. `final-cut-reference.md`
[S7105].

### H22 First thing before opening the Final Cut angle editor?
Duplicate the multicam clip in the browser. `multicam-method.md` [S7102].

### H23 What is known of Kuleshov's original film?
Not known to survive; use the principle, not a claim it was measured.
`montage-and-match.md` [S7110].

### H24 Five kinds of montage named in the Soviet school?
Metric, rhythmic, tonal, overtonal, intellectual. `montage-and-match.md`
[S7108].

### H25 A graphic match tolerance as a starting point?
Shared shape within 5 % of frame width. `montage-and-match.md`
[S7109] [judgment].

### H26 (expert) Four shots, cuts at 3, 4.2 and 10.6 s, film 13 s: ASL?
3.25 s (median 2.7; shortest 1.2; longest 6.4).
`edit-checks.mjs asl 13 3 4.2 10.6`. `index.md`.

### H27 (expert) Why does cutting exactly on the beat feel late?
The eye registers the change after the ear hears it; move picture 1 to
2 frames early and check on speakers. `montage-and-match.md`.

### H28 (expert) Two cameras 137 ms out; which check finds it?
`edit-checks.mjs sync a.raw b.raw` cross-correlates envelopes; it
returned 137 on a known pair. `multicam-method.md`.

### H29 (expert) Why can waveform sync look locked and drift?
Echoey rooms, music beds, two speakers apart; check at the end of a
long take. `multicam-method.md`.

### H30 (expert) Words in a 5 minute film that is 70 % interview?
A mid-run template change: where is the number written? On the series sheet,
one value. `series-edit.md`.

### H31 (expert) Why is an adjacent product shot a compliance issue?
Neighbouring shots imply a link, so a result claim is read in every
adjacency. `montage-and-match.md` [S7110].

### H32 Length of a recap and the fact count?
15 to 25 s, three facts, 5 to 8 s a fact. `series-edit.md` [judgment].

### H33 (expert) Why does a mid-run template change hurt?
Every later title moves by frames; use one number on the series sheet.
`series-edit.md`.

### H34 (selection) Ten phones and cameras, sound on each, a panel talk. Sync?
Waveform sync. Timecode: phones carry none; markers: ten claps is slow.
`multicam-method.md`.

### H35 (selection) A 15 s sound-led bumper: which montage?
Metric, on the bar. Rhythmic needs content that changes length; a plain
cut ignores the sound. `montage-and-match.md`.

### H36 (selection) An Adobe freelancer must open the cut, or nobody will?
If they must open it, brief them with sequence settings and the lock
list; if nobody will, deliver files. `premiere-and-ae-reference.md`.

### H37 (selection) Twelve 4K angles, slow disk: optimised, proxy, original?
Proxy for the cut; originals for the grade. Optimised helps only if the
disk holds it. `resolve-edit-page.md`; `final-cut-reference.md`
[S7102] [S7105].

### H38 (selection) A 40-minute interview, a one-answer testimonial: paper edit?
A story series with weekly gaps against a daily run: which gets a recap?
The weekly one; the daily run takes a one-line hook. `series-edit.md`.

### H39 (selection) Thirty daily films against three one-offs. Template?
Template for thirty; build the three separately. `series-edit.md`.

### H40 (selection) Colour is the brand: editor's match or the grade?
The grade; the editor's balance is a labelled guide. `grade-in-the-edit.md`.
