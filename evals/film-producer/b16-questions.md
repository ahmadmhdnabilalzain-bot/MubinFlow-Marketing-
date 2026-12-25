# B16 questions: flicker, camera bodies, loudness, checksums, rates

Each answer names the file that holds it. Score each question `0` wrong
or harmful, `1` junior, `2` competent, `3` senior. A fresh agent using
only the pack passes with no `0` and a mean of at least 2.7.

### B16-Q9: short-form loudness
A 30 s spot reads -22.7 LUFS, short-term max -17.9, true peak -0.8
dBTP. Pass?

Answer: loudness fails (0.3 LU off, QC tolerance 0.2); short-term max
passes (limit -18.0, +0.2); peak passes (-1 dBTP, +-0.3 dB). Gain -0.3 dB
and re-read. No loudness range limit applies. File:
`playbooks/qc-time-and-technical-rejection.md`.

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
