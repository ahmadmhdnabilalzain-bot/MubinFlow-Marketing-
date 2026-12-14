import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkTimeline, checkShots, format } from './otio-check.mjs';

const rt = (value, rate = 24) => ({ value, rate });
const media = (avail, rate) => ({ available_range: {
  start_time: rt(0, rate), duration: rt(avail, rate) } });
const clip = (name, start, dur, avail, rate = 24) => ({
  OTIO_SCHEMA: 'Clip.2', name,
  source_range: { start_time: rt(start, rate), duration: rt(dur, rate) },
  active_media_reference_key: 'DEFAULT_MEDIA',
  media_references: { DEFAULT_MEDIA: media(avail, rate) },
});
const doc = (...children) => ({ tracks: { children: [
  { name: 'V1', kind: 'Video', children }] } });

test('check: a clean cut passes', () => {
  const out = checkTimeline(doc(clip('A', 0, 48, 500), clip('B', 10, 24, 40)));
  assert.deepEqual(out, []);
  assert.equal(format(out), 'PASS');
});

test('check: edge, range at the media end passes, one over fails', () => {
  assert.deepEqual(checkTimeline(doc(clip('A', 16, 24, 40))), []);
  const out = checkTimeline(doc(clip('A', 17, 24, 40)));
  assert.match(out[0], /error A: source range runs past the media/);
});

test('check: mixed rate and gap are warnings, no range is an error', () => {
  const g = { OTIO_SCHEMA: 'Gap.1',
    source_range: { start_time: rt(0), duration: rt(12) } };
  const out = checkTimeline(
    doc(clip('A', 0, 48, 500), g, clip('B', 0, 30, 500, 30)));
  assert.ok(out.some((l) => /warning gap in V1/.test(l)));
  assert.ok(out.some((l) => /warning B: rate 30/.test(l)));
  const bad = { OTIO_SCHEMA: 'Clip.2', name: 'C', source_range: null };
  assert.match(checkTimeline(doc(bad))[0], /error C: no source range/);
});

const csv = 'Timecode List:,00:00:00.000\nScene Number,Start Frame,End Frame\n'
  + '1,0,74\n2,75,79\n3,80,200\n';

test('shots: a shot under the minimum is reported', () => {
  const out = checkShots(csv, 15);
  assert.deepEqual(out, ['short shot at frame 75: 5 frames']);
  assert.match(format(out), /FAIL$/);
});

test('shots: edge, a shot of exactly the minimum passes', () => {
  assert.deepEqual(checkShots(csv, 5), []);
});
