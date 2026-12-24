// Scans of the pool rules of LEDGER 4tz (W-DOOR): every service string
// a call passes resolves, no call defaults its service, and every
// render port demands the id of its plan call.
import fs from "node:fs";
import path from "node:path";
import { code, walk } from "./door-scan.mjs";

// ---- every service string passed to a model call resolves (W-DOOR) ----

/** Files where a `service:` key means something else (and what). */
export const NOT_POOL_SERVICE = {
  "packages/host-pg/src/blobs-object.ts": "the S3 service of a request",
  "packages/media-gen/src/stt-scribe.ts": "the speech vendor's name",
  "packages/media-gen/src/stt-types.ts": "the speech vendor's name",
  "packages/media-gen/src/stt-gemini.ts": "the speech vendor's name",
  "tools/lib/fal-scribe.mjs": "the speech vendor's name",
  "tools/cost-report.mjs": "a report row label",
  "packages/connect-google/src/ga4-report.ts": "a Google API name",
  "packages/connect-google/src/gsc-inspect.ts": "a Google API name",
  "packages/connect-google/src/gsc-query.ts": "a Google API name",
  "packages/connect-google/src/gtm-read.ts": "a Google API name",
  "packages/marketing/src/marketing/services/survey-map.ts":
    "page words a survey looks for",
  "apps/web/src/server/signup-world.ts": "a signup form field",
  "packages/ui-library/src/samples.ts": "sample page text",
  "packages/ui-library/src/samples-ar.ts": "sample page text",
  "packages/ui-library/src/elements/kit-words.ts":
    "sample page text: a `services` label word, no call",
  "packages/contract/src/marketing-product.ts": "the product's own ids",
  "packages/contract/src/marketing-product-platforms.ts": "platform rows",
  "packages/contract/src/marketing-intake-chat.ts": "a default reference",
};
const SERVICE_LIT = new RegExp("\\bservices?\\s*(?::|\\?\\?=|=)\\s*"
  + "(\\[[^\\]]*\\]|[\"'`][\\w-]+[\"'`])", "g");

/** The service strings a file passes to a call, as written. */
export function serviceLiterals(name, text) {
  if (NOT_POOL_SERVICE[name]) return [];
  const out = [];
  for (const m of code(text).matchAll(SERVICE_LIT)) {
    for (const s of m[1].matchAll(/["'`]([\w-]+)["'`]/g)) out.push(s[1]);
  }
  return out;
}

/** Every service string in the product's source that the map does not
 * resolve: `check(id)` throws for one it does not know. */
export function unknownServices(root, check) {
  const bad = [];
  for (const d of ["tools", "packages", "engines", "apps"]) {
    for (const f of walk(path.join(root, d))) {
      const name = path.relative(root, f);
      for (const s of serviceLiterals(name, fs.readFileSync(f, "utf8"))) {
        try { check(s); } catch { bad.push(`${name}: "${s}"`); }
      }
    }
  }
  return bad;
}

// ---- a call names its service; none is defaulted (W-DOOR, LEDGER 4tz) ----

/** Scripts whose whole path is one service by rule, and may set it as
 * their environment's default: file -> [service, why]. Any other file
 * that defaults a service is a fault. */
const WEB = "the website design library: website work only";
const WEBSITE_ONLY = ["template-art", "cd-judge", "mockup-beat",
  "effects-imagery", "pack-beat", "effects-beat", "floor-gate",
  "media-review", "props-judge", "scenes-judge", "interface-beat",
  "templates-beat", "cursors-beat", "concept-bench", "app-art",
  "shaders-beat", "floor-all", "effects-imagery-judge"];
const ONE = { "scheduler-scenario": "social-campaigns",
  "floor-social": "social-content", "logo-beat": "logo-and-identity",
  "logo-live-run": "logo-and-identity", "card-art": "logo-and-identity",
  "profile-pictures": "social-content" };
export const SERVICE_BY_PATH = {
  ...Object.fromEntries(WEBSITE_ONLY.map((n) => [`tools/${n}.mjs`,
    ["website", WEB]])),
  ...Object.fromEntries(Object.entries(ONE).map(([n, v]) => [
    `tools/${n}.mjs`, [v, `a ${v} script only`]])),
};
/** Files whose default picks a stored record to open, and sends no
 * model call: file -> why. */
export const ROUTING_DEFAULT = {
  "apps/web/src/server/api-ports.ts": [/sayNow|service \?\?/,
    "which stored chat the app's API talks to"],
  "tools/lib/pool-proof.mjs": [/c\.service \?\? "none"/,
    "a report's name for a logged call without one"],
  "apps/web/src/server/chat-run.ts": [/\ba\.service\b|\bservice \?\?/,
    "which stored chat key a page opens"],
  "tools/lib/make-host.mjs": [/signed\?\.service/,
    "which intake word set a signed brief uses"],
  "tools/lib/pool-proof.mjs": [/c\.service \?\?/,
    "labels a stored usage record that names no service"],
};
const DEFAULTED = new RegExp("MF_USAGE_SERVICE\\s*\\?\\?=\\s*[\"'](\\S+?)[\"']"
  + "|\\bservices?\\s*\\?\\?\\s*[\"'](\\S+?)[\"']", "g");

/** The problems of a file that defaults a service instead of taking
 * it from the order or the caller. */
export function serviceDefaultProblems(name, text) {
  const out = [];
  for (const m of code(text).matchAll(DEFAULTED)) {
    const svc = m[1] ?? m[2];
    const line = code(text).split("\n").find((l) => l.includes(m[0]));
    if (ROUTING_DEFAULT[name]?.[0].test(line ?? "")) continue;
    const ok = SERVICE_BY_PATH[name];
    if (!ok) out.push(`${name}: defaults the service to "${svc}"; a call `
      + "names its own service (4tz)");
    else if (ok[0] !== svc) out.push(`${name}: defaults "${svc}", listed `
      + `as "${ok[0]}"`);
  }
  return out;
}

/** Every service default in the product's source. */
export function scanServiceDefaults(root) {
  return ["tools", "packages", "engines", "apps"].flatMap((d) =>
    walk(path.join(root, d))).flatMap((f) => serviceDefaultProblems(
    path.relative(root, f), fs.readFileSync(f, "utf8")));
}

// ---- render ports (LEDGER 4tz, W-DOOR) ----

/** Ports that send a prompt a model wrote to a picture, film or voice
 * maker. They carry no system text, so the door cannot put the pool in
 * them; instead each requires the id of the pool-carrying plan call
 * that wrote the prompt (`planId`), and refuses a render without it.
 * file -> why. Visual making is paused (4tr): none is run. */
export const RENDER_PORTS = {
  "packages/media-gen/src/adapter-fal.ts": "fal picture and film queue",
  "packages/media-gen/src/fal-run.ts": "fal typed operations",
  "packages/media-gen/src/eleven-common.ts": "ElevenLabs audio posts",
};

/** Files that send to a render host and make nothing from a prompt. */
export const NOT_RENDER = {
  "packages/media-gen/src/stt-scribe.ts": "speech to text: sends sound",
};

/** The problems of a render port that does not demand a plan id. */
export function renderPortProblems(name, text) {
  if (!RENDER_PORTS[name]) return [];
  return /noPlan\(\s*c\.planId\s*\)/.test(code(text)) ? []
    : [`${name}: a render port that does not refuse a render with no `
      + "plan id (4tz)"];
}

/** Every listed render port is checked, and every file that talks to
 * the fal queue or ElevenLabs from packages/media-gen is listed. */
export function scanRenderPorts(root) {
  const out = [];
  for (const f of Object.keys(RENDER_PORTS)) {
    const p = path.join(root, f);
    if (!fs.existsSync(p)) out.push(`${f}: listed render port is gone`);
    else out.push(...renderPortProblems(f, fs.readFileSync(p, "utf8")));
  }
  for (const f of walk(path.join(root, "packages", "media-gen", "src"))) {
    const name = path.relative(root, f);
    const t = code(fs.readFileSync(f, "utf8"));
    const sends = /c\.http\(\s*\{[^}]*method:\s*"POST"/s.test(t)
      && /queue\.fal\.run|ELEVEN_BASE/.test(t);
    if (!RENDER_PORTS[name] && !NOT_RENDER[name] && sends) {
      out.push(`${name}: sends to a render host but is not a listed `
        + "render port");
    }
  }
  return out;
}
