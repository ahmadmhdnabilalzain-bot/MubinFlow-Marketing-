// The pack checks of pages and sound, and those that belong to a step
// but whose input the step does not hold: they say so, every time.
import { list, rec, str } from "./pack-gate-pieces";
import { none, type Adapter } from "./pack-gate-words";

const needs = (what: string): Adapter => () =>
  ({ ...none(), missing: [`needs ${what}`] });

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
    return { ...f, missing: ["needs the measured loudness and true peak"] };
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
  "web-developer/rich-site-check": needs("the page's HTML; the step holds "
    + "only its address"),
  "web-developer/motion-audit": needs("the page's CSS and JavaScript files"),
  "web-developer/csp-check": needs("the Content-Security-Policy sent"),
  "quality-reviewer/probe-report": needs("the sound file's ffprobe report"),
  "crm-email-specialist/email-check": needs("the built HTML of the email"),
  "measurement/check-tracking-plan": needs("the tracking plan in the "
    + "script's own JSON shape"),
  "ppc-specialist/check-meta-build": needs("the build in the script's own "
    + "JSON shape"),
  "ppc-specialist/check-platform-build": needs("the build in the script's "
    + "own JSON shape"),
};
