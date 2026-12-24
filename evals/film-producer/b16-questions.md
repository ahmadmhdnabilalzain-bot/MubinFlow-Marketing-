# B16 questions: flicker, camera bodies, loudness, checksums, rates

Each answer names the file that holds it. Score each question `0` wrong
or harmful, `1` junior, `2` competent, `3` senior. A fresh agent using
only the pack passes with no `0` and a mean of at least 2.7.

### B16-Q1: 25 fps and 100 Hz light
A 25 fps shot under 50 Hz mains lights. Which shutter angles are
flicker-free, and what does "frame rate = pulse rate / n" guarantee?

Answer: P = 100 Hz, 25 = 100/4: every frame starts at the same phase,
so no frame-to-frame pumping at any angle. Banding across a frame needs
whole periods: 90, 180, 270, 360 degrees. 24 fps gives 100/24 = 4.17: it
beats. File: `frameworks/flicker-and-tlci.md`.

- 3: separates pumping from banding and lists the four angles.
  1: says any angle is safe. 0: says 24 fps at 180 degrees is safe.

### B16-Q2: 100 fps slow motion under mains light
Can 100 fps run at 180 degrees under 100 Hz light?

Answer: frames match (n = 1) but exposure is half a period, so each
frame carries a bright and a dark bar. Only 360 degrees is whole; the
body stops at 356, ripple about 1.1%: test. File:
`frameworks/flicker-and-tlci.md`.

- 3: gives half period and the 356 limit. 0: says safe.

### B16-Q3: PWM LED wall at 2,000 Hz
The wall pulses at 2,000 Hz. Rate the shot at 24 fps 180 degrees, and
400 fps 180 degrees.

Answer: 24 fps: 41.67 periods, ripple at most 0.8%: acceptable. 400 fps:
2.5 periods, up to 20%: bands; use 360 degrees (5 periods) or a faster
wall. Never fix by shortening the shutter. File:
`frameworks/flicker-and-tlci.md`.

### B16-Q4: mixed sources
A 100 Hz lamp and a 3,840 Hz wall in one frame. Which rate?

Answer: no film rate from 24 to 60 is on both lists (common divisors of
100 and 3,840 are 20, 10, 5). Make 25 fps safe for the lamp and bound
the wall by exposure: E = 1/50 s gives 76.8 periods, ripple 0.3%. File:
`frameworks/flicker-and-tlci.md`.

### B16-Q5: TLCI
A panel sheet says CRI 95 and no TLCI. What is the TLCI Qa scale, and
what is the watershed?

Answer: ask for TLCI-2012 Qa or shoot a chart. Qa 50 is a daylight
fluorescent tube, the watershed between correctable and not. Film-style
labels run from "too hard, not worth trying" to "perfect"; use that
column for graded and cut work. File: `frameworks/flicker-and-tlci.md`.

### B16-Q6: ALEXA 35 Xtreme at 150 fps
ProRes 4444 4K 16:9 UHD at 150 fps on an Xtreme in a 41 C yard. Is it
in the plan?

Answer: 150 fps is the table maximum for ProRes 4444 UHD on both drives,
but above 120 fps the operating ceiling is +40 C, so 41 C is out;
shade, cool or drop to 120 fps. Name the High Speed licence installed.
File: `frameworks/camera-specs-and-flicker.md`.

- 3: temperature trap and licence installed. 0: ignores the ceiling.

### B16-Q7: drive and codec
ARRIRAW 4K 16:9 at 100 fps on an ALEXA 35, and ProRes on an Express
drive.

Answer: ARRIRAW 4K 16:9 is 55 fps on a 1 TB drive, 120 on 2 TB: write a
2 TB drive. The Express drive is ProRes only; ARRIRAW needs 1 or 2 TB. File:
`frameworks/camera-specs-and-flicker.md`.

### B16-Q8: installed licences
The house lists a High Speed licence "available". Does 120 fps stay in
the plan?

Answer: only a licence installed on the hired body counts; have the client ask
the house to confirm, add a hire line (7 or 30 days) or plan 60 fps on the base
body. File: `frameworks/camera-specs-and-flicker.md`.

### B16-Q9: short-form loudness
A 30 s spot reads -22.7 LUFS, short-term max -17.9, true peak -0.8
dBTP. Pass?

Answer: loudness fails (0.3 LU off, QC tolerance 0.2); short-term max
passes (limit -18.0, +0.2); peak passes (-1 dBTP, +-0.3 dB). Gain -0.3 dB
and re-read. No loudness range limit applies. File:
`playbooks/qc-time-and-technical-rejection.md`.

### B16-Q10: checksum tool
The DIT asks for sha256 in ascmhl. Answer, and what exit code means a
mismatch?

Answer: not allowed: md5, sha1, xxh128, xxh3, xxh64, c4 only. A
mismatch on create exits 11, missing file 10, new file on diff 21 (run
with ascmhl 1.2). File: `playbooks/storage-and-disclosure.md`.

### B16-Q11: frame rates
A 120 fps shot goes into a 24000/1001 film. Slow factor, and how long is
a 720-frame clip?

Answer: 120 / (24000/1001) = 5.005x. 720 frames last 30.03 s; 719 last
29.99 s; state the side. File: `frameworks/frame-rate-arithmetic.md`.

### B16-Q12: AI disclosure
A generated presenter looks like a real person; the grade and subtitles
were added in post. What does the row record?

Answer: "photoreal synthetic face" and the label setting from
`platform-specs`; the likeness rule in `compliance` first; the grade
and text are edits only, not synthetic. File:
`playbooks/storage-and-disclosure.md`.
