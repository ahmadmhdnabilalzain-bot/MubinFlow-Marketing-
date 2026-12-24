// The pack checks of page paths and of the sound mix.
import { list, rec, str } from "./pack-gate-pieces";
import { none, type Adapter } from "./pack-gate-words";

const urls: Adapter = (m, body) => {
  const f = none();
  for (const p of list(body.pages)) {
    const path = str(p.path);
    if (!path) continue;
    const url = `https://site.invalid/${path.replace(/^\//, "")}`;
    for (const x of m.checkUrl!(url)) {
      (x.severity === "error" ? f.faults : f.advice)
        .push(`page ${path}: ${x.rule}: ${x.fix}`);
    }
  }
  return f;
};

/** The loudness target's tolerance is the step's own schema rule; the
 * script adds the true peak ceiling of -1 dBTP. */
const mix: Adapter = (m, body) => {
  const f = none();
  const x = rec(body.mix);
  const lufs = x.measuredLufs, peak = x.truePeakDbtp;
  if (typeof lufs !== "number" || typeof peak !== "number") {
    return f; // the schema refuses a mix without them
  }
  if (!m.loudness!(lufs, peak, { target: lufs }).peakOk) {
    f.faults.push(`the mix peaks at ${peak} dBTP: bring the true peak to `
      + "-1 dBTP or lower");
  }
  return f;
};

export const OTHER_GATES: Record<string, Adapter> = {
  "seo-specialist/check-url-design": urls,
  "creative-director/craft-checks": mix,
};
