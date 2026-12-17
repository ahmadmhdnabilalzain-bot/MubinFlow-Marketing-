// One loudness target per kind, in LUFS, with a true-peak ceiling and
// a length range in seconds. Stated here so the tests and the READMEs
// read the same numbers. A clip under 0.4 s cannot take an integrated
// loudness (the gate works in 400 ms blocks), so every clip is padded
// with silence to one second before it is measured; the catalogue
// says so in `lufsBasis`.
export const TARGETS = {
  ui: { lufs: -24, tp: -2, min: 0.03, max: 0.6, tol: 1.5,
    use: "clicks, hovers, toggles, taps, keys: quiet, never fatiguing" },
  whoosh: { lufs: -20, tp: -1.5, min: 0.3, max: 2, tol: 1.5,
    use: "wipes, swipes and slides between scenes or screens" },
  notification: { lufs: -20, tp: -2, min: 0.2, max: 2, tol: 1.5,
    use: "chimes, pings and pops that ask for a glance" },
  status: { lufs: -20, tp: -2, min: 0.2, max: 1.5, tol: 1.5,
    use: "success, error and warning cues, a rising or falling fifth" },
  ambience: { lufs: -28, tp: -3, min: 12, max: 12, tol: 1.5,
    use: "12 second beds that loop with no seam, under speech" },
  riser: { lufs: -20, tp: -1.5, min: 1.5, max: 5, tol: 1.5,
    use: "build-ups into a hit or a reveal" },
  impact: { lufs: -18, tp: -1, min: 0.4, max: 3, tol: 1.5,
    use: "hits, booms and drops on a cut or a title" },
  sting: { lufs: -20, tp: -1.5, min: 0.8, max: 3.5, tol: 1.5,
    use: "short logo and end-card stings" },
};

export const KINDS = Object.keys(TARGETS);
