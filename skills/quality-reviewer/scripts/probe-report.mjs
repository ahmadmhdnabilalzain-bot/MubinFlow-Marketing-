// Reads `ffprobe -print_format json -show_format -show_streams` output and
// checks the file against a delivery spec. Usage:
//   ffprobe -v error -print_format json -show_format -show_streams f.mp4 \
//     | node probe-report.mjs [spec.json]
// Each check returns pass, fail or held. It reads container facts only; it
// does not look at pictures or listen (see library/measured-qc/measured-qc.md).
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const num = (r) => {
  if (r === undefined || r === "0/0") return NaN;
  const [a, b = 1] = String(r).split("/").map(Number);
  return a / b;
};
const row = (id, status, detail) => ({ id, status, detail });

function frameRate(v, spec) {
  const r = num(v.r_frame_rate), a = num(v.avg_frame_rate);
  if (!(r > 0) || !(a > 0)) return row("frame-rate", "held", "no rate");
  const vfr = Math.abs(r - a) / r > 0.001;
  const off = spec.fps && Math.abs(r - spec.fps) > 0.01;
  const s = vfr || off ? "fail" : "pass";
  return row("frame-rate", s, `r=${r.toFixed(3)} avg=${a.toFixed(3)}`
    + (vfr ? " variable" : "") + (off ? ` want ${spec.fps}` : ""));
}

function fieldOrder(v) {
  const f = v.field_order ?? "unknown";
  const ok = f === "progressive";
  return row("field-order", ok ? "pass" : f === "unknown" ? "held" : "fail",
    f);
}

function colourTags(v) {
  const miss = ["color_range", "color_space", "color_transfer",
    "color_primaries"].filter((k) => !v[k] || v[k] === "unknown");
  return row("colour-tags", miss.length ? "fail" : "pass",
    miss.length ? `untagged: ${miss.join(", ")}` : "all four tagged");
}

function size(v, spec) {
  if (!spec.width) return row("size", "held", "no spec");
  const ok = v.width === spec.width && v.height === spec.height;
  return row("size", ok ? "pass" : "fail", `${v.width}x${v.height}`);
}

function audio(a, spec) {
  if (!a) return row("audio", spec.audio === false ? "pass" : "fail",
    "no audio stream");
  const sr = Number(a.sample_rate);
  const ok = !spec.sampleRate || sr === spec.sampleRate;
  return row("audio", ok ? "pass" : "fail",
    `${a.codec_name} ${sr} Hz ${a.channels} ch`);
}

function durations(s, f) {
  const d = s.map((x) => Number(x.duration)).filter((x) => x > 0);
  const gap = d.length > 1 ? Math.max(...d) - Math.min(...d) : 0;
  const v = gap > 0.1 ? "fail" : "pass";
  return row("stream-duration", v,
    `gap ${gap.toFixed(3)} s of ${Number(f?.duration ?? 0).toFixed(2)} s`);
}

export function probeReport(json, spec = {}) {
  const st = json.streams ?? [];
  const v = st.find((x) => x.codec_type === "video");
  const a = st.find((x) => x.codec_type === "audio");
  if (!v) throw new Error("no video stream in the probe output");
  const checks = [frameRate(v, spec), fieldOrder(v), colourTags(v),
    size(v, spec), audio(a, spec), durations(st, json.format)];
  const failed = checks.filter((c) => c.status === "fail").length;
  const held = checks.filter((c) => c.status === "held").length;
  return { checks, verdict: failed ? "fail" : held ? "held" : "pass" };
}

function main(argv) {
  const spec = argv[0] ? JSON.parse(readFileSync(argv[0], "utf8")) : {};
  const rep = probeReport(JSON.parse(readFileSync(0, "utf8")), spec);
  for (const c of rep.checks) console.log(`${c.status} ${c.id}: ${c.detail}`);
  console.log(`verdict: ${rep.verdict}`);
  process.exitCode = rep.verdict === "fail" ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2));
}
