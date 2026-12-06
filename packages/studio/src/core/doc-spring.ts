import { p, type DocEntry } from './doc-type';

const S = '{ stiffness: 200, damping: 20 }';
const sp = p('spring', 'mass (1), stiffness > 0, damping >= 0');

export const DOC_SPRING: readonly DocEntry[] = [
  {
    name: 'springAt',
    purpose: 'Value of a damped spring from 0 to 1 at a frame, in closed '
      + 'form: a fractional frame is exact.',
    notFor: 'Opacity or blur (it overshoots); a fixed length (use '
      + 'springByBounce).',
    params: [sp, p('frame', 'any real number'), p('fps', '> 0', '30')],
    numbers: ['house spring k 200, c 20: peak 4.3 per cent, rest frame 14',
      'default k 100, c 10: peak 16.3 per cent, rest frame 27'],
    call: `springAt(${S}, 6)`,
    expected: 0.9333,
  },
  {
    name: 'springValue',
    purpose: 'The same spring at t seconds.',
    notFor: 'Frames: use springAt.',
    params: [sp, p('t', 'seconds, any real')],
    numbers: ['0 for t <= 0'],
    call: `springValue(${S}, 0.2)`,
    expected: 0.9333,
  },
  {
    name: 'framesToRest',
    purpose: 'First whole frame from which the spring stays within 1 per '
      + 'cent of its target.',
    notFor: 'Perceived length: the move reads as done earlier.',
    params: [sp, p('fps', '> 0', '30'), p('thr', '0..1', '0.01')],
    numbers: ['stored table: SPRING_TABLE (9 rows)'],
    call: `framesToRest(${S})`,
    expected: 14,
  },
  {
    name: 'peakOvershoot',
    purpose: 'Peak overshoot as a fraction (0.043 is 4.3 per cent).',
    notFor: 'Springs with damping ratio 1 or more: always 0.',
    params: [sp],
    numbers: ['exp(-pi z / sqrt(1 - z^2)), z = c / (2 sqrt(k m))'],
    call: `peakOvershoot(${S})`,
    expected: 0.0432,
  },
  {
    name: 'peakFrame',
    purpose: 'Frame (fractional) of the first, highest peak.',
    notFor: 'Springs with no visible overshoot: returns null.',
    params: [sp, p('fps', '> 0', '30')],
    numbers: ['house spring peaks at frame 9.42'],
    call: `peakFrame(${S})`,
    expected: 9.4248,
  },
  {
    name: 'dampingRatio',
    purpose: 'z = c / (2 sqrt(k m)): under 1 overshoots, 1 or more not.',
    notFor: 'Duration: see framesToRest.',
    params: [sp],
    numbers: ['house spring z is 0.707'],
    call: `dampingRatio(${S})`,
    expected: 0.7071,
  },
  {
    name: 'springByBounce',
    purpose: 'A spring from bounce 0..1 that is at rest exactly at '
      + '`durationFrames`.',
    notFor: 'Bounce 1: it still settles (damping ratio 0.05) but wobbles '
      + 'for the whole duration.',
    params: [p('bounce', '0..1; clamped'),
      p('durationFrames', '> 0'), p('fps', '> 0', '30')],
    numbers: ['bounce 0 is critical damping, no overshoot',
      'bounce 0.3 over 24 frames: k 68.0, c 11.8'],
    call: 'round(springByBounce(0.3, 24), 1)',
    expected: { mass: 1, stiffness: 68, damping: 11.8 },
  },
];
