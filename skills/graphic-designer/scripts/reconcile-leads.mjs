// Platform lead count against the first-party log.
// Usage: node reconcile-leads.mjs --log N --platform ios=N,android=N
//   [--factor device:F]   (suspected double-fire factor, e.g. ios:2)
// Prints the raw total, the halved (divided) figure, the gap to the
// log and what the gap means. Exit 0 always unless input is bad (2).
import { pathToFileURL } from "node:url";

export function reconcile({ log, platform, factor }) {
  if (!(log > 0)) throw new Error("log count must be above zero");
  const rows = Object.entries(platform);
  if (!rows.length) throw new Error("no platform counts");
  const raw = rows.reduce((n, [, v]) => n + v, 0);
  let adjusted = raw;
  if (factor) {
    const have = platform[factor.device];
    if (have === undefined) throw new Error(`no device ${factor.device}`);
    if (!(factor.by > 1)) throw new Error("factor must be above 1");
    adjusted = raw - have + have / factor.by;
  }
  const gap = adjusted - log;
  return { raw, adjusted, log, gap, pct: (gap / log) * 100 };
}

export function parse(argv) {
  const get = (k) => argv[argv.indexOf(k) + 1];
  const platform = {};
  for (const p of (get("--platform") ?? "").split(",").filter(Boolean)) {
    const [d, v] = p.split("=");
    platform[d] = Number(v);
  }
  const f = argv.includes("--factor") ? get("--factor").split(":") : null;
  return {
    log: Number(get("--log")),
    platform,
    factor: f ? { device: f[0], by: Number(f[1]) } : null,
  };
}

export function describe(r) {
  const sign = r.gap > 0 ? "over" : r.gap < 0 ? "under" : "level with";
  const lines = [
    `platform total ${r.raw}; reconciled ${r.adjusted}; log ${r.log}`,
    `gap ${r.gap > 0 ? "+" : ""}${r.gap} (${r.pct.toFixed(1)}%): ` +
      `platform is ${sign} the log`,
  ];
  if (r.gap < 0) lines.push("under the log: expected where iOS declines");
  if (r.gap > 0) lines.push("over the log: look for duplicates");
  return lines.join("\n");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  try {
    console.log(describe(reconcile(parse(process.argv.slice(2)))));
  } catch (err) {
    console.error(err.message);
    process.exit(2);
  }
}
