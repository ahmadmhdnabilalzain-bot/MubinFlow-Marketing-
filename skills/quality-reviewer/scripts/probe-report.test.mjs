import test from "node:test";
import assert from "node:assert/strict";
import { probeReport } from "./probe-report.mjs";

const video = {
  codec_type: "video", width: 1920, height: 1080, r_frame_rate: "25/1",
  avg_frame_rate: "25/1", field_order: "progressive", duration: "30.0",
  color_range: "tv", color_space: "bt709", color_transfer: "bt709",
  color_primaries: "bt709",
};
const audio = { codec_type: "audio", codec_name: "aac", channels: 2,
  sample_rate: "48000", duration: "30.0" };
const spec = { width: 1920, height: 1080, fps: 25, sampleRate: 48000 };
const get = (r, id) => r.checks.find((c) => c.id === id);

test("a clean 1080p25 file with four colour tags passes", () => {
  const r = probeReport({ streams: [video, audio], format: {} }, spec);
  assert.equal(r.verdict, "pass");
  assert.equal(get(r, "colour-tags").status, "pass");
});

test("variable rate, untagged colour and short audio all fail", () => {
  const v = { ...video, avg_frame_rate: "2997/100", color_space: undefined,
    field_order: "tt" };
  const a = { ...audio, duration: "29.5" };
  const r = probeReport({ streams: [v, a], format: {} }, spec);
  assert.equal(r.verdict, "fail");
  assert.match(get(r, "frame-rate").detail, /variable/);
  assert.match(get(r, "colour-tags").detail, /color_space/);
  assert.equal(get(r, "field-order").status, "fail");
  assert.equal(get(r, "stream-duration").status, "fail");
});

test("edge: no spec holds the size check; no video stream throws", () => {
  const r = probeReport({ streams: [video, audio], format: {} });
  assert.equal(get(r, "size").status, "held");
  assert.equal(r.verdict, "held");
  assert.throws(() => probeReport({ streams: [audio] }), /no video/);
});
