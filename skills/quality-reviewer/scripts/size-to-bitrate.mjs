// Size cap to target bitrate. Usage:
//   node size-to-bitrate.mjs <cap_mb> <seconds> [audio_kbps] [measured_mbps]
// Convention: 1 MB = 1,000,000 bytes (decimal). A platform that counts
// MiB (1,048,576 bytes) allows about 4.9 per cent more; the decimal
// figure is the safe one. Total Mbps = cap_mb x 8 / seconds.
import { pathToFileURL } from "node:url";

export function sizeToBitrate(capMb, seconds, audioKbps = 0, measured) {
  if (!(capMb > 0) || !(seconds > 0) || !(audioKbps >= 0)) {
    throw new Error("cap_mb and seconds must be positive");
  }
  const totalMbps = (capMb * 8) / seconds;
  const videoMbps = totalMbps - audioKbps / 1000;
  const out = { totalMbps, videoMbps, unit: "decimal MB (10^6 bytes)" };
  if (videoMbps <= 0) out.verdict = "impossible: audio uses the cap";
  else if (measured !== undefined) {
    out.measuredMbps = measured;
    out.verdict = measured > videoMbps ? "fail" : "pass";
  }
  return out;
}

const r2 = (x) => Math.round(x * 100) / 100;

function main(argv) {
  const [cap, sec, aud, meas] = argv.map(Number);
  const o = sizeToBitrate(cap, sec, aud || 0, meas);
  console.log(`total ${r2(o.totalMbps)} Mbps; video ${r2(o.videoMbps)} Mbps`);
  console.log(`unit: ${o.unit}`);
  if (o.verdict) console.log(`measured ${o.measuredMbps ?? "-"}: ${o.verdict}`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2));
}
