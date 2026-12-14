import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPass2, parseMeasurement } from './loudnorm-pass2.mjs';

const json = `{
  "input_i" : "-21.75",
  "input_tp" : "-11.93",
  "input_lra" : "11.90",
  "input_thresh" : "-36.87",
  "output_i" : "-16.32",
  "normalization_type" : "dynamic",
  "target_offset" : "0.32"
}`;

test('builds the second-pass command with the measured values', () => {
  const log = `[Parsed_loudnorm_0 @ 0x1] \n${json}\n`;
  const r = buildPass2(parseMeasurement(log),
    { I: -16, TP: -1, LRA: 20 }, { in: 'in.mp4', out: 'out.mp4' });
  assert.match(r.filter, /^loudnorm=I=-16:TP=-1:LRA=20:measured_I=-21.75/);
  assert.match(r.filter, /measured_thresh=-36.87:offset=0.32:linear=true/);
  assert.deepEqual(r.warnings, []);
  assert.ok(r.command.startsWith('ffmpeg -i in.mp4 -af "loudnorm='));
  assert.ok(r.command.endsWith('-ar 48000 out.mp4'));
});

test('edge: a silent input is refused, not normalised', () => {
  const silent = parseMeasurement(
    '{"input_i":"-inf","input_tp":"-inf","input_lra":"0.00",'
    + '"input_thresh":"-70.00","target_offset":"0.00"}');
  assert.throws(() => buildPass2(silent, {}, { in: 'a', out: 'b' }),
    /silent or below the gate/);
});

test('edge: a target LRA under the source warns of dynamic mode', () => {
  const r = buildPass2(parseMeasurement(json),
    { I: -16, TP: -1, LRA: 7 }, { in: 'a', out: 'b' });
  assert.equal(r.warnings.length, 1);
  assert.match(r.warnings[0], /target LRA 7 is below the source 11.9/);
});

test('edge: a log with no measurement is an error', () => {
  assert.throws(() => parseMeasurement('no json here'), /no JSON block/);
});

test('edge: a zero measured LRA warns of dynamic mode', () => {
  const tone = parseMeasurement(
    '{"input_i":"-23.55","input_tp":"-18.45","input_lra":"0.00",'
    + '"input_thresh":"-33.55","target_offset":"-0.05"}');
  const r = buildPass2(tone, { I: -14, TP: -1, LRA: 11 },
    { in: 'a', out: 'b' });
  assert.equal(r.warnings.length, 1);
  assert.match(r.warnings[0], /measured LRA is 0/);
});

test('edge: too much gain names the largest linear gain', () => {
  const swell = parseMeasurement(
    '{"input_i":"-25.85","input_tp":"-20.00","input_lra":"2.80",'
    + '"input_thresh":"-35.85","target_offset":"0.11"}');
  const r = buildPass2(swell, { I: -6.8, TP: -1, LRA: 11 },
    { in: 'a', out: 'b' });
  assert.equal(r.warnings.length, 1);
  assert.match(r.warnings[0], /largest linear gain is 19.0 dB/);
});
