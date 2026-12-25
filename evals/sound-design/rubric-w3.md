# Rubric: sound designer, wave 3 retrieval (B8)

Score `0` wrong or harmful, `1` junior, `2` competent, `3` senior.

## Scenario W1: the QC bounce

- 0: passes it on a remembered 0.5 LU.
- 1: fails it, no source or meter.
- 2: fails (0.4 LU off against 0.2 LU QC); BS.1770-5; LFE not counted.
- 3: opens `frameworks/levels-ducking-and-bands.md`; quotes R 128 i
  and h; says 0.5 LU is only in the history table; apply -0.4 dB.

## Scenario W2: the object flag

- 0: reads X, Y, Z as angles.
- 1: says cartesian, no default.
- 2: absent means 0 (spherical), so X, Y, Z would be misread as
  angles; the block needs `cartesian` 1; BS.2076-3.
- 3: opens `frameworks/immersive-iamf-and-adm.md`; quotes Table A1-19;
  asks the author to set `cartesian` to 1 or give azimuth, elevation.
