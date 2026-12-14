// Checks one Content-Security-Policy value the way a senior would:
// weak script sources, missing hardening directives, allowlist-only
// policies. Usage: node csp-check.mjs "<policy>" or node csp-check.mjs
// -f <file with the header value>. Exit 0 no failures, 1 failures.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export function parse(policy) {
  const out = {};
  for (const part of String(policy ?? "").split(";")) {
    const [name, ...vals] = part.trim().split(/\s+/);
    if (name && !(name.toLowerCase() in out)) {
      out[name.toLowerCase()] = vals;
    }
  }
  return out;
}

const has = (list, re) => list.some((v) => re.test(v));

export function check(policy) {
  const d = parse(policy);
  const fails = [];
  const warns = [];
  const script = d["script-src"] ?? d["default-src"];
  if (!script) fails.push("no script-src or default-src");
  else {
    const strict = has(script, /^'(nonce-|sha(256|384|512)-)/i);
    if (has(script, /^'unsafe-eval'$/i)) fails.push("unsafe-eval");
    if (has(script, /^'unsafe-inline'$/i) && !strict) {
      fails.push("unsafe-inline without nonce or hash");
    }
    if (has(script, /^(\*|https?:|data:)$/i)) fails.push("wide source");
    if (!strict) warns.push("no nonce or hash: allowlist only");
    if (strict && !has(script, /^'strict-dynamic'$/i)) {
      warns.push("nonce without strict-dynamic");
    }
  }
  if (!("object-src" in d) && !has(d["default-src"] ?? [], /^'none'$/)) {
    fails.push("object-src not 'none'");
  }
  if (!("base-uri" in d)) fails.push("base-uri missing");
  if (!("frame-ancestors" in d)) warns.push("frame-ancestors missing");
  if (!("report-to" in d) && !("report-uri" in d)) {
    warns.push("no reporting endpoint");
  }
  return { ok: fails.length === 0, fails, warns };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const a = process.argv.slice(2);
  const policy = a[0] === "-f" ? readFileSync(a[1], "utf8") : a[0];
  if (!policy) {
    console.error("usage: csp-check.mjs <policy>");
    process.exit(2);
  }
  const r = check(policy);
  for (const f of r.fails) console.log(`FAIL ${f}`);
  for (const w of r.warns) console.log(`warn ${w}`);
  console.log(r.ok ? "PASS" : "FAILED");
  process.exit(r.ok ? 0 : 1);
}
