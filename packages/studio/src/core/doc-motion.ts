import { p, type DocEntry } from './doc-type';

const B = '{ strength: 0.5, bounces: 4, squash: 2 }';
const ov = p('params', 'freq 2..4 Hz, decay 4..8 per second',
  'freq 3, decay 5');
const vel = p('velocity', 'units per second: the speed of the move at the '
  + 'join (use exitVelocity)');

export const DOC_STAGGER: readonly DocEntry[] = [
  {
    name: 'stagger',
    purpose: 'Start frames for a set of items: each or amount, from, '
      + 'grid, a curve on the spread, reverse for right-to-left.',
    notFor: 'Exits (slow); characters of Arabic or other joined scripts; '
      + 'a spread over 18 frames.',
    params: [p('count', 'whole, 1 or more'),
      p('each | amount', 'frames per step | total frames', 'each 3'),
      p('from', 'first|last|centre|edges|random|index', 'first'),
      p('grid', '{ rows, columns, axis x|y|both }', 'one row'),
      p('ease', 'preset | bezier | function', 'linear'),
      p('reverse', 'boolean: swaps sides for right-to-left', 'false'),
      p('seed', 'whole', '1'), p('itemLength', 'frames', '0')],
    numbers: ['2 to 4 frames between lines and words, 1 for characters',
      'result: starts, frames (rounded), spread, lastFinish'],
    call: 'stagger({ count: 5, each: 3, from: "centre", itemLength: 12 })',
    expected: {
      starts: [6, 3, 0, 3, 6], frames: [6, 3, 0, 3, 6], spread: 6,
      lastFinish: 18,
    },
  },
];

export const DOC_SETTLE: readonly DocEntry[] = [
  {
    name: 'overshootOffset',
    purpose: 'Offset from the target t seconds after a move arrives: '
      + 'v sin(wt) / e^(dt) / w. Its speed at t = 0 is the incoming speed.',
    notFor: 'Type at levels 1 and 2; opacity. You do not set the '
      + 'amplitude: it comes from the speed.',
    params: [vel, p('t', 'seconds after arrival'), ov],
    numbers: ['freq 3, decay 5: first peak 2.1 frames after arrival'],
    call: 'overshootOffset(1, 0.07)',
    expected: 0.0362,
  },
  {
    name: 'overshootPeak',
    purpose: 'Time and size of the first, highest overshoot.',
    notFor: 'A move that ends at rest: no speed, no overshoot.',
    params: [vel, ov],
    numbers: ['higher frequency gives lower overshoot'],
    call: 'round(overshootPeak(1), 4)',
    expected: { t: 0.0696, offset: 0.0362 },
  },
  {
    name: 'overshootRest',
    purpose: 'Seconds after arrival until the offset stays under a limit.',
    notFor: 'Frames: multiply by fps.',
    params: [vel, p('limit', 'same units as the move, > 0'), ov],
    numbers: ['decay 5 halves the swing every 0.14 s'],
    call: 'overshootRest(3, 0.01)',
    expected: 0.5535,
  },
  {
    name: 'exitVelocity',
    purpose: 'Speed at the end of a curve (units per second).',
    notFor: 'The start of a curve.',
    params: [p('curve', 'function of 0..1'), p('travel', 'units'),
      p('frames', '> 0'), p('fps', '> 0', '30')],
    numbers: ['a straight move of 60 over 12 frames: 150 per second'],
    call: 'round(exitVelocity((x) => x, 60, 12), 2)',
    expected: 150,
  },
  {
    name: 'moveThenOvershoot',
    purpose: 'A move along a curve, then the overshoot that keeps its '
      + 'exit speed: the value at a frame.',
    notFor: 'Springs: they already overshoot by themselves.',
    params: [p('from, to', 'numbers'), p('frames', '> 0'),
      p('curve', 'function of 0..1'), p('frame', 'any real'), ov],
    numbers: ['speed at the join is continuous within 2 per cent'],
    call: 'round(moveThenOvershoot(0, 100, 12, (x) => x, 14), 3)',
    expected: 109.038,
  },
  {
    name: 'bounceHeight',
    purpose: 'Height above the floor (1 at the start, 0 on each contact) '
      + 'for progress 0..1: a fall, then parabolas that lose energy.',
    notFor: 'Opacity; calm brands.',
    params: [p('strength', '0..1: share of height lost per bounce'),
      p('bounces', 'whole 1..6 (2 to 6 advised)'),
      p('squash', '0..4; 2 gives 0.87 tall on the first hit', '0')],
    numbers: ['total 24 to 45 frames', 'height never below 0',
      'each repeat comes sooner: time scales with sqrt(height)'],
    call: `round(bounceHeight(${B}, 0.5), 4)`,
    expected: 0.1357,
  },
  {
    name: 'bounceValue',
    purpose: '1 minus the height: progress of the fall, never past 1.',
    notFor: 'Position of a thing that falls the other way: flip it.',
    params: [p('params', 'as bounceHeight'), p('p', '0..1')],
    numbers: ['0 at the start; 1 at every contact'],
    call: `round(bounceValue(${B}, 0.5), 4)`,
    expected: 0.8643,
  },
  {
    name: 'bounceContacts',
    purpose: 'Progress of each floor contact (the first is the fall).',
    notFor: 'Frames: multiply by the length.',
    params: [p('params', 'as bounceHeight')],
    numbers: ['one more entry than bounces'],
    call: `round(bounceContacts(${B}), 4)`,
    expected: [0.2164, 0.5224, 0.7388, 0.8918, 1],
  },
  {
    name: 'squashStretch',
    purpose: 'Width and height scale; sx x sy is 1 (volume kept).',
    notFor: 'Type (never), logos whose guidelines forbid distortion.',
    params: [p('params', 'as bounceHeight; squash 0..4'), p('p', '0..1')],
    numbers: ['squash 2: 1.15 wide by 0.87 tall on the first impact'],
    call: `round(squashStretch(${B}, 0.2164), 3)`,
    expected: { sx: 1.149, sy: 0.87 },
  },
];
