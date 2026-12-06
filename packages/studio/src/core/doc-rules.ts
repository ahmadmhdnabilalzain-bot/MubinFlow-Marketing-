import { p, type DocEntry } from './doc-type';

export const DOC_RULES: readonly DocEntry[] = [
  {
    name: 'solveTimeline',
    purpose: 'Lays events out (sequence, parallel, hold, label, overlap '
      + 'as a share of the previous event), solves the total, and gives '
      + 'every text event its reading time. Plain data: from and to.',
    notFor: 'Rendering: the output becomes clips later.',
    params: [p('items', 'event | hold | label | parallel | sequence'),
      p('fps', '> 0', '30'), p('piece', 'frames; later ends are reported')],
    numbers: ['total = sum of lengths less the overlaps',
      'overlap 0..100, rounded to whole frames',
      'reading: 0.3 s + 0.25 s per English word, 0.3 s + 0.3 s per '
      + 'Arabic word, 1 s least, both languages: longer + 0.5 s'],
    call: 'solveTimeline([{ kind: "event", id: "a", length: 20 }, '
      + '{ kind: "event", id: "b", length: 10, overlap: 25 }]).total',
    expected: 25,
  },
  {
    name: 'readingFrames',
    purpose: 'Frames of reading time owed to a text, rounded up.',
    notFor: 'Speech-led captions: they follow the timed transcript.',
    params: [p('text', '{ en?: words, ar?: words }'), p('fps', '> 0', '30')],
    numbers: ['6 English words: 1.8 s, 54 frames'],
    call: 'readingFrames({ en: 6 })',
    expected: 54,
  },
  {
    name: 'readingSeconds',
    purpose: 'Seconds of reading time (minimum 1).',
    notFor: 'Frames: use readingFrames.',
    params: [p('text', '{ en?: words, ar?: words }')],
    numbers: ['6 Arabic words: 2.1 s'],
    call: 'readingSeconds({ ar: 6 })',
    expected: 2.1,
  },
  {
    name: 'checkLevel',
    purpose: 'Holds motion facts to a declared level 1..4 and returns '
      + 'refusals as sentences with the file each limit comes from.',
    notFor: 'Judging taste: it only checks the numbers in LEVEL_RULES.',
    params: [p('level', '1 | 2 | 3 | 4'),
      p('facts', 'list of MotionFact (all fields optional but subject)')],
    numbers: ['level 1: travel 12 px, no overshoot', 'level 2: slide 32 px, '
      + 'stagger step 3 frames', 'level 3: overshoot 5 per cent, '
      + 'parallax 3 per cent', 'level 4: overshoot 17 per cent',
      'any level: full-frame scale 20 per cent per second'],
    call: 'checkLevel(1, [{ subject: "Title", travelPx: 24 }]).refusals',
    expected: ['Title: travel is 24 px, over the limit of 12 px at '
      + 'motion level 1 (skills/motion-design/restraint.md).'],
  },
];
