// Stored table: spring (mass 1) at 30 fps, rest within 1 per cent.
// Generated once from the closed form; spring.test.ts checks the
// function against it, so a change to the solver is seen. The first
// six rows are the table of skills/motion-design/easing-and-springs.md.
// Columns: stiffness, damping, zeta, overshoot, peak frame, rest frame.

export type SpringRow = readonly [
  number, number, number, number, number | null, number,
];

export const SPRING_TABLE: readonly SpringRow[] = [
  [100, 10, 0.5, 0.16303, 10.88, 27],
  [100, 15, 0.75, 0.02838, 14.25, 20],
  [200, 20, 0.7071, 0.04321, 9.42, 14],
  [200, 28, 0.9899, 0, null, 14],
  [300, 30, 0.866, 0.00433, 10.88, 9],
  [170, 26, 0.9971, 0, null, 16],
  [400, 18, 0.45, 0.20535, 5.28, 14],
  [120, 12, 0.5477, 0.12788, 10.28, 24],
  [250, 22, 0.6957, 0.04771, 8.3, 13],
];
