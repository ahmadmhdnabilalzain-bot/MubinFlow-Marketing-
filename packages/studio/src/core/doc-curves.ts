import { p, type DocEntry } from './doc-type';

const E = 'standard';

export const DOC_CURVES: readonly DocEntry[] = [
  {
    name: 'ease',
    purpose: 'Eased progress 0..1 for a named preset of the pack library '
      + '(standard, decelerate, accelerate, emphasised, expoOut ...).',
    notFor: 'Opacity or blur with an overshooting preset (backOut): the '
      + 'value leaves 0..1 and clamps into a flat stop.',
    params: [p('name', 'one of EASE_NAMES'), p('p', 'any; clamped to 0..1')],
    numbers: ['ease(name, 0) is exactly 0 and ease(name, 1) exactly 1',
      'standard at 0.25 is 0.61; at 0.5 is 0.88'],
    call: `ease('${E}', 0.25)`,
    expected: 0.6072,
  },
  {
    name: 'cubicBezier',
    purpose: 'A custom curve (x1, y1, x2, y2) with its limits checked.',
    notFor: 'Springs; use springByBounce. Throws if x is outside 0..1.',
    params: [p('x1, x2', '0..1'), p('y1, y2', 'any finite number')],
    numbers: ['y above 1 or below 0 makes overshoot',
      'Carbon sets are in CARBON: productive and expressive, each with '
      + 'standard, entrance, exit'],
    call: 'cubicBezier(0.2, 0, 0.38, 0.9)',
    expected: [0.2, 0, 0.38, 0.9],
  },
  {
    name: 'linearThrough',
    purpose: 'Straight lines through given points (x from 0 to 1).',
    notFor: 'Smooth motion: the speed changes in jumps at each point.',
    params: [p('points', '2 or more [x, y]; x starts 0, ends 1, rises')],
    numbers: ['returns a function of progress; clamps outside 0..1'],
    call: 'linearThrough([[0, 0], [0.5, 1], [1, 0.5]])(0.75)',
    expected: 0.75,
  },
  {
    name: 'steps',
    purpose: 'Stepped progress: n equal jumps (CSS rules for the jump).',
    notFor: 'Anything that should glide.',
    params: [p('n', 'whole, 1 or more'),
      p('jump', 'end | start | both | none', 'end')],
    numbers: ['steps(4) at 0.3 is 0.25; value at 1 is exactly 1'],
    call: '[0, 0.3, 0.6, 1].map(steps(4))',
    expected: [0, 0.25, 0.5, 1],
  },
  {
    name: 'msToFrames',
    purpose: 'Milliseconds to whole frames: round(ms x fps / 1000).',
    notFor: 'Half frames: the result is always whole.',
    params: [p('ms', 'number'), p('fps', 'positive', '30')],
    numbers: ['70, 150, 400 ms (Carbon tokens) are 2, 5, 12 frames at 30'],
    call: 'msToFrames(150)',
    expected: 5,
  },
  {
    name: 'isMonotone',
    purpose: 'True when a curve never goes down over 0..1.',
    notFor: 'Proving monotone for all inputs: it samples 200 points.',
    params: [p('f', 'function of 0..1'), p('n', 'samples', '200')],
    numbers: ['presets other than backOut are monotone'],
    call: `isMonotone((x) => ease('${E}', x))`,
    expected: true,
  },
  {
    name: 'peakOf',
    purpose: 'Highest value of a curve over 0..1 (overshoot above 1).',
    notFor: 'A spring that runs past progress 1: use peakOvershoot.',
    params: [p('f', 'function of 0..1'), p('n', 'samples', '400')],
    numbers: ["backOut peaks at about 1.10"],
    call: "peakOf((x) => ease('backOut', x))",
    expected: 1.0978,
  },
];
