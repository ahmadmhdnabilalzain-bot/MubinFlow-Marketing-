// No side doors (LEDGER 4la): a file under tools/ or packages/ that
// names a paid host may use the network only through the usage
// gateway (tools/lib/usage.mjs), and the default seams that the paid
// adapters send through must be the gateway's.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { PAID_HOSTS } from "./lib/usage-meter.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKIP = new Set(["node_modules", "dist", ".next", "tests", "test",
  "test-results"]);
const HOSTS = Object.keys(PAID_HOSTS);
// Raw ways to reach the network: a bare fetch, node's own clients,
// or a command line client.
const RAW = [/(^|[^.\w])fetch\((?!\w+\??:)/, /globalThis\.fetch/,
  /node:https?"/, /\bundici\b/, /\bcurl\b/, /XMLHttpRequest/, /\?\? fetch\b/,
  /: Http = fetch\b/];
const GATE = /lib\/usage\.mjs"/;
// The default seams of the paid adapters, which must be the gateway.
const SEAMS = ["packages/media-gen/src/http.ts",
  "packages/viewer-av/src/http.ts", "packages/edit-remote/src/runpod.ts",
  "packages/scene-kit/src/render/remote.ts",
  "packages/studio/three-d/src/blender-runpod.ts",
  "packages/scene-kit/scripts/proof-textures.ts"];

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (!SKIP.has(e.name)) walk(p, out); }
    else if (/\.(ts|tsx|mjs|js|sh)$/.test(e.name)
      && !/\.(test|d)\.[mc]?[tj]sx?$|\.d\.mts$/.test(e.name)) out.push(p);
  }
  return out;
}

const files = ["tools", "packages"]
  .flatMap((d) => walk(path.join(ROOT, d)));
const rel = (f) => path.relative(ROOT, f);

test("a file that names a paid host reaches the network by the gateway",
  () => {
    const bad = [];
    for (const f of files) {
      const text = fs.readFileSync(f, "utf8");
      if (!HOSTS.some((h) => text.includes(h))) continue;
      if (RAW.some((r) => r.test(text)) && !GATE.test(text)) {
        bad.push(rel(f));
      }
    }
    assert.deepEqual(bad, [], "side doors to a paid host");
  });

test("the default seams of the paid adapters are the gateway", () => {
  for (const s of SEAMS) {
    const text = fs.readFileSync(path.join(ROOT, s), "utf8");
    assert.match(text, GATE, `${s} imports the gateway`);
    assert.match(text, /gated(Fetch|Http)/, `${s} sends through it`);
    assert.doesNotMatch(text, /\?\? fetch\b|: Http = fetch\b/, s);
  }
});

test("the gateway names every paid host of the brief", () => {
  for (const h of ["mf-gemini-relay.mubinflow.workers.dev",
    "mf-google-relay.mubinflow.workers.dev", "api.elevenlabs.io",
    "queue.fal.run", "api.higgsfield.ai", "api.runpod.ai",
    "api.runpod.io", "rest.runpod.io"]) {
    assert.ok(HOSTS.includes(h), h);
  }
});
