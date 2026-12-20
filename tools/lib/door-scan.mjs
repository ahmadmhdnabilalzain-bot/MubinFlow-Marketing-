// The scan behind the knowledge door's test (LEDGER 4sk): finds every
// model call site in the product's source and names those that do not
// go through the one door (`gatedCommand` / `gatedFetch`, which
// assemble knowledge and rules and refuse when any is missing), or go
// through it without carrying what it hands over.
import fs from "node:fs";
import path from "node:path";

import { PAID_HOSTS } from "./usage-meter.mjs";

const hosts = Object.entries(PAID_HOSTS).filter(([, p]) =>
  p === "anthropic" || p === "google").map(([h]) => h.replace(/\./g,
  "\\."));
const MODEL_HOST = new RegExp(hosts.join("|"));
const RAW_FETCH = /(?<![.\w])fetch\(/;
const DOOR = /gated(Fetch|Http)\b/;
const CARRIES = /withKnowledge\(|knowledgeSystem\(|\bk\.text\b|\.\.\.k\b/;
const CMD = /(?<![.\w])gatedCommand\(/;
const SPAWN = /(?<![.\w])spawnClaude\(/;

/** Stand-ins that make no model call (and why). */
export const NOT_CALLS = {
  "tools/lib/concept-testkit.mjs": "scripted answers for tests",
  "tools/lib/usage.mjs": "the gateway itself",
  "tools/lib/claude-spawn.mjs": "starts the process; callers carry",
};

/** Files that pass a caller's usage context on: the caller names the
 * service (LEDGER 4tz). */
export const SERVICE_FROM_CALLER = {
  "tools/lib/motion-voice.mjs": "usage comes from motion-notes",
  "tools/lib/motion-gemini.mjs": "usage comes from motion-notes",
  "tools/lib/preview-preflight.mjs": "a free check, no model call",
};

/** SDK files whose callers wrap them (and where). */
export const SDK_WRAPPED = {
  "packages/runner/src/sdk-session.ts": "doorSession at every caller",
  "packages/runner/src/council-member.ts": "marketingMeteredSeat",
};

const code = (t) => t.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/
  .test(l)).join("\n");

/** The problems of one file, given its repo-relative name and text. */
export function fileProblems(name, text) {
  if (NOT_CALLS[name]) return [];
  const t = code(text);
  const out = [];
  if (MODEL_HOST.test(t) && RAW_FETCH.test(t) && !DOOR.test(t)) {
    out.push(`${name}: calls a model host with a raw fetch, past the door`);
  }
  if (SPAWN.test(t) && !CMD.test(t)) {
    out.push(`${name}: starts the Claude command outside gatedCommand`);
  }
  if (/claude-agent-sdk/.test(t) && /(?<![.\w])query\(/.test(t)
    && !CMD.test(t) && !SDK_WRAPPED[name]) {
    out.push(`${name}: queries the Claude SDK outside the door`);
  }
  const bare = [...t.matchAll(/sdkSession\(/g)].filter((m) =>
    !/doorSession\(\s*$/.test(t.slice(Math.max(0, m.index - 14),
      m.index)));
  const door = CMD.test(t) && CARRIES.test(t);
  if (bare.length && !door && !/^packages\/runner\/src\//.test(name)) {
    out.push(`${name}: runs a model session with sdkSession outside `
      + "doorSession");
  }
  if (CMD.test(t) && !CARRIES.test(t)) {
    out.push(`${name}: calls through gatedCommand but never puts the `
      + "door's knowledge into the call");
  }
  // a wrapper is not trusted by its name: the CALL SITE of a council
  // member must meter it itself (W-DOOR, 4tz)
  if (/marketingClaudeCouncilMember\(/.test(t)
    && !/marketingMeteredSeat\(/.test(t)
    && !/council-member\.ts$/.test(name)) {
    out.push(`${name}: builds a council member and never meters it `
      + "(marketingMeteredSeat) at this call site");
  }
  if (/(?<![.\w])(\w+\.)?withUsage\(/.test(t) && !/service/i.test(t)
    && !SERVICE_FROM_CALLER[name]) {
    out.push(`${name}: opens a usage context without a service (4tz)`);
  }
  return out;
}

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (/^(node_modules|dist|tests?|lab|\.)/.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(mjs|ts)$/.test(e.name) && !/\.(test|d)\./.test(e.name)) {
      out.push(p);
    }
  }
  return out;
}

/** Every problem in the product's source under `root`. */
export function scan(root) {
  return ["tools", "packages", "engines", "apps"].flatMap((d) =>
    walk(path.join(root, d))).flatMap((f) => fileProblems(
    path.relative(root, f), fs.readFileSync(f, "utf8")));
}

// ---- raw calls to the picture and model hosts, lab/ and scripts/ too ----

const FAL_HOSTS = ["queue.fal.run", "queue.falrun.com", "fal.run"];
const RAW_HOST = new RegExp([...FAL_HOSTS.map((h) => h.replace(/\./g,
  "\\.")), MODEL_HOST.source].map((x) => `(?<![\\w.])${x}`)
  .join("|"));
const RAW_CALL = /(?<![.\w])fetch\(|https?\.request\(|\bcurl\b/;

/** Files that only name a host (planted fault text, the meter). */
export const NOT_RAW = {
  "lab/w-rules-u06/faults.mjs": "text of a planted fault",
  "lab/w-arabic-fix/plant.py": "plants raw fetches, to prove tests",
};

/** The problem of one file that calls a fal or model host itself,
 * outside the usage gateway; [] when it goes through `gatedFetch`. */
export function rawHostProblems(name, text) {
  if (NOT_RAW[name] || NOT_CALLS[name]) return [];
  const t = code(text);
  return RAW_HOST.test(t) && RAW_CALL.test(t) && !DOOR.test(t)
    ? [`${name}: calls a fal or model host outside the usage gateway`]
    : [];
}

function walkAll(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (/^(node_modules|dist|\.)/.test(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkAll(p, out);
    else if (/\.(mjs|js|ts|sh|py)$/.test(e.name)
      && !/\.(test|d)\./.test(e.name)) out.push(p);
  }
  return out;
}

/** Every raw host call anywhere in the repository: tools, packages,
 * apps, engines, lab and scripts. */
export function scanRaw(root) {
  return fs.readdirSync(root, { withFileTypes: true })
    .filter((e) => e.isDirectory() && !/^(node_modules|dist|\.)/
      .test(e.name)).flatMap((e) => walkAll(path.join(root, e.name)))
    .flatMap((f) => rawHostProblems(path.relative(root, f),
      fs.readFileSync(f, "utf8")));
}

// ---- every service string passed to a model call resolves (W-DOOR) ----

/** Files where a `service:` key means something else (and what). */
export const NOT_POOL_SERVICE = {
  "packages/host-pg/src/blobs-object.ts": "the S3 service of a request",
  "packages/media-gen/src/stt-scribe.ts": "the speech vendor's name",
  "packages/media-gen/src/stt-types.ts": "the speech vendor's name",
  "packages/media-gen/src/stt-gemini.ts": "the speech vendor's name",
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
  "packages/contract/src/marketing-product.ts": "the product's own ids",
  "packages/contract/src/marketing-product-platforms.ts": "platform rows",
  "packages/contract/src/marketing-intake-chat.ts": "a default reference",
};
const SERVICE_LIT = /\bservices?\s*(?::|\?\?=|=)\s*(\[[^\]]*\]|["'`][\w-]+["'`])/g;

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
export const SERVICE_BY_PATH = {
  "tools/template-art.mjs": ["website", "website design library, only website work"],
  "tools/cd-judge.mjs": ["website", "judges website design pieces"],
  "tools/mockup-beat.mjs": ["website", "website design library, only website work"],
  "tools/effects-imagery.mjs": ["website", "website design library, only website work"],
  "tools/pack-beat.mjs": ["website", "website design library, only website work"],
  "tools/effects-beat.mjs": ["website", "website design library, only website work"],
  "tools/floor-gate.mjs": ["website", "the website floor"],
  "tools/media-review.mjs": ["website", "reviews website media"],
  "tools/props-judge.mjs": ["website", "website design library, only website work"],
  "tools/scenes-judge.mjs": ["website", "website design library, only website work"],
  "tools/interface-beat.mjs": ["website", "website design library, only website work"],
  "tools/templates-beat.mjs": ["website", "website design library, only website work"],
  "tools/cursors-beat.mjs": ["website", "website design library, only website work"],
  "tools/concept-bench.mjs": ["website", "website concepts"],
  "tools/app-art.mjs": ["website", "website design library, only website work"],
  "tools/shaders-beat.mjs": ["website", "website design library, only website work"],
  "tools/floor-all.mjs": ["website", "the website floor"],
  "tools/effects-imagery-judge.mjs": ["website", "website design library, only website work"],
  "tools/scheduler-scenario.mjs": ["social-campaigns", "a social-campaigns script only"],
  "tools/floor-social.mjs": ["social-content", "a social-content script only"],
  "tools/logo-beat.mjs": ["logo-and-identity", "a logo-and-identity script only"],
  "tools/logo-live-run.mjs": ["logo-and-identity", "a logo-and-identity script only"],
  "tools/card-art.mjs": ["logo-and-identity", "a logo-and-identity script only"],
  "tools/profile-pictures.mjs": ["social-content", "a social-content script only"],
};
/** Files whose default picks a stored record to open, and sends no
 * model call: file -> why. */
export const ROUTING_DEFAULT = {
  "apps/web/src/server/chat-run.ts": [/\ba\.service\b|\bservice \?\?/,
    "which stored chat key a page opens"],
  "tools/lib/make-host.mjs": [/signed\?\.service/,
    "which intake word set a signed brief uses"],
};
const DEFAULTED = /MF_USAGE_SERVICE\s*\?\?=\s*["'](\S+?)["']|\bservices?\s*\?\?\s*["'](\S+?)["']/g;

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
