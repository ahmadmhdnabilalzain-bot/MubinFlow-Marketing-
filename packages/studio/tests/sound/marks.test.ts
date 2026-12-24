// A sound tied to a clip moves with that clip and with nothing else.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { composeSoundEvents } from '../../src/sound/compose';

const comp = (second: number, events: unknown[]) => ({
  canvas: { width: 1080, height: 1920, fps: 30, frames: 300 },
  tracks: [{ id: 't', clips: [
    { id: 'count', component: 'counter', from: 60, to: 119 },
    { id: 'card', component: 'end-card', from: second, to: 299 },
  ] }],
  soundEvents: events,
});
const events = [
  { event: 'tick', at: { clip: 'count', plus: 0.2 } },
  { event: 'hit', at: { clip: 'card' } },
];
const run = (second: number, ev = events) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'marks-'));
  return composeSoundEvents(comp(second, ev), dir);
};

describe('sound events tied to clips', () => {
  it('lands on the clip start, plus the offset in seconds', () => {
    const r = run(180);
    expect(r.landings.map((l) => l.atSeconds)).toEqual([2.2, 6]);
  });
  it('moves only the sound of the clip that moved', () => {
    const before = run(180);
    const after = run(195);
    expect(after.landings[0]).toMatchObject({ atSeconds: 2.2,
      peakSeconds: before.landings[0]?.peakSeconds });
    expect(after.landings[1]?.atSeconds).toBe(6.5);
    expect(fs.readFileSync(after.landings[0]!.file))
      .toEqual(fs.readFileSync(before.landings[0]!.file));
  });
  it('refuses a clip the film does not have', () => {
    expect(() => run(180, [{ event: 'hit', at: { clip: 'nope' } }]))
      .toThrow(/no clip "nope"/);
  });
  it('refuses an offset that leaves the film', () => {
    expect(() => run(180, [{ event: 'hit',
      at: { clip: 'card', plus: 30 } }])).toThrow(/inside the film/);
  });
});
