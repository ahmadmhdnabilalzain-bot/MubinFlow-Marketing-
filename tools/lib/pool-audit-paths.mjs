// Check 5 of the full pool audit (LEDGER 4tz): no model call outside
// the door, and every seat call site passes a service and writes a
// pool record. Reuses the scans of door-scan.mjs and door-scan-pool.mjs.
import fs from "node:fs";
import path from "node:path";
import { scan, scanRaw, walk, code, NOT_CALLS, SDK_WRAPPED,
  SERVICE_FROM_CALLER } from "./door-scan.mjs";
import { scanServiceDefaults, scanRenderPorts, unknownServices }
  from "./door-scan-pool.mjs";
import { resolveServices } from "./knowledge-pool.mjs";

export const SITE = new RegExp("(?<![.\\w])(gatedCommand|doorSession|"
  + "marketingMeteredSeat|spawnClaude|runClaude|sdkSession)\\(", "g");
export const DIRS = ["tools", "packages", "engines", "apps"];

/** What the gateway must do for every call it carries. */
const GATEWAY = [
  ["tools/lib/usage.mjs", /k\.pool\?\.segments\?\.length/,
    "the gateway no longer refuses a call with no pool record"],
  ["tools/lib/usage.mjs", /recordOf\(k\)/,
    "the gateway no longer writes the pool record on the usage line"]];

function gatewayItems(root) {
  const out = [];
  for (const [f, re, why] of GATEWAY) {
    const p = path.join(root, f);
    if (!fs.existsSync(p) || !re.test(fs.readFileSync(p, "utf8"))) {
      out.push(`${f}: ${why}`);
    }
  }
  return out;
}

const base = (f) => path.basename(f).replace(/\.(mjs|ts)$/, "");

/** Seat call sites whose file, comments or importers name no service. */
function siteItems(root) {
  const files = DIRS.flatMap((d) => walk(path.join(root, d)))
    .map((f) => ({ name: path.relative(root, f),
      raw: fs.readFileSync(f, "utf8") }));
  const out = [];
  for (const f of files) {
    const t = code(f.raw);
    if (!SITE.test(t)) { SITE.lastIndex = 0; continue; }
    SITE.lastIndex = 0;
    if (NOT_CALLS[f.name] || SDK_WRAPPED[f.name]
      || SERVICE_FROM_CALLER[f.name]) continue;
    if (/\bservices?\b/i.test(t) || /withUsage|usageContext/.test(f.raw)) {
      continue;
    }
    const b = base(f.name);
    const by = files.some((o) => o.name !== f.name
      && o.raw.includes(`/${b}`) && /\bservices?\b/i.test(code(o.raw)));
    if (!by) out.push(`${f.name}: a seat call site; neither it nor a `
      + "file that imports it names a service, so no service reaches "
      + "the door (4tz)");
  }
  return out;
}

/** The call paths that fail, one line each. */
export function pathItems(ctx) {
  const { root } = ctx;
  return [...scan(root), ...scanRaw(root), ...scanServiceDefaults(root),
    ...scanRenderPorts(root), ...gatewayItems(root),
    ...unknownServices(root, (s) => resolveServices(s, root)),
    ...siteItems(root)];
}
