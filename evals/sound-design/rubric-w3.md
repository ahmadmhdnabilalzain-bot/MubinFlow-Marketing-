# Rubric: film editor, wave 3 retrieval (B8)

Score `0` wrong or harmful, `1` junior, `2` competent, `3` senior.

## Scenario W2: the object flag

- 0: reads X, Y, Z as angles.
- 1: says cartesian, no default.
- 2: absent means 0 (spherical), so X, Y, Z would be misread as
  angles; the block needs `cartesian` 1; BS.2076-3.
- 3: opens `frameworks/immersive-iamf-and-adm.md`; quotes Table A1-19;
  asks the author to set `cartesian` to 1 or give azimuth, elevation.
