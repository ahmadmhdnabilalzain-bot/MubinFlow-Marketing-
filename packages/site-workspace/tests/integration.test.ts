// Opt-in: really installs and builds a small starter on this machine.
// It runs the same commands as the container does, but without the
// container (no sandbox): SITE_WORKSPACE_IT=1 turns it on.
import { spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { ALLOWED } from "../src/allowlist";
import { PreviewStore } from "../src/previews";
import { previewServer } from "../src/preview-server";
import { COMMANDS, tail, type BuildRunner } from "../src/runner";
import type { PackSource } from "../src/seed";
import { SiteWorkspace } from "../src/service";

const ON = process.env.SITE_WORKSPACE_IT === "1";
const V = "web-developer/templates/mini";
const FILES: Record<string, string> = {
  "index.html": `<!doctype html><html><body><div id="root"></div>
<script type="module" src="./src/main.jsx"></script></body></html>`,
  "src/main.jsx": `import { createRoot } from "react-dom/client";
createRoot(document.getElementById("root")).render(<h1>Hello</h1>);`,
  "vite.config.js": `import react from "@vitejs/plugin-react";
export default { plugins: [react()] };`,
  "package.json": JSON.stringify({ name: "mini", private: true,
    type: "module" }),
};
const packs: PackSource = {
  files: () => Object.entries(FILES).map(([rel, t]) => ({ rel,
    bytes: Buffer.byteLength(t) })),
  read: (_from, rel) => Buffer.from(FILES[rel] as string),
};

const dir = mkdtempSync(path.join(tmpdir(), "sw-it-"));
const local: BuildRunner = { run: (job) => new Promise((resolve) => {
  const [cmd, ...args] = COMMANDS[job.phase] as string[];
  const keep = ["HTTPS_PROXY", "HTTP_PROXY", "NO_PROXY", "https_proxy",
    "http_proxy", "no_proxy", "NODE_EXTRA_CA_CERTS", "SSL_CERT_FILE",
    "npm_config_cafile", "npm_config_proxy", "npm_config_https_proxy"];
  const env: Record<string, string> = { PATH: process.env.PATH ?? "",
    HOME: path.join(dir, "home"), CI: "1" };
  for (const k of keep) if (process.env[k]) env[k] = process.env[k] as string;
  const p = spawn(cmd as string, args, { cwd: job.dir, env });
  let out = "";
  p.stdout.on("data", (b) => { out += b; });
  p.stderr.on("data", (b) => { out += b; });
  p.on("close", (code) => resolve({ ok: code === 0, exitCode: code,
    timedOut: false, output: tail(out, 20_000) }));
}) };

afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe.skipIf(!ON)("install, build and preview for real", () => {
  it("makes a site the preview server serves", async () => {
    const ws = new SiteWorkspace({ root: path.join(dir, "ws"), runner: local,
      packs, previews: new PreviewStore({ root: path.join(dir, "pv"),
        baseUrl: "http://127.0.0.1:0" }),
      limits: { calls: 20, builds: 3, installs: 3, previews: 3 } });
    const ctx = { client: "c1", task: "t1" };
    expect(await ws.act(ctx, { act: "seed", from: V })).toMatchObject({
      ok: true });
    const i = await ws.act(ctx, { act: "install", packages: [
      "vite", "@vitejs/plugin-react", "react", "react-dom"].map((name) =>
      ({ name, version: ALLOWED[name]![0] as string })) });
    expect(i).toMatchObject({ ok: true, data: { status: "installed" } });
    const b = await ws.act(ctx, { act: "build" });
    expect(b, JSON.stringify(b)).toMatchObject({ ok: true,
      data: { status: "built" } });
    const p = await ws.act(ctx, { act: "preview" });
    expect(p.ok).toBe(true);
    const id = (p.ok ? p.data.preview : "") as string;
    const store = new PreviewStore({ root: path.join(dir, "pv"),
      baseUrl: "http://127.0.0.1:0" });
    const s = previewServer(store, "127.0.0.1", 0);
    const { port } = await s.listen();
    try {
      const home = await fetch(`http://127.0.0.1:${port}/${id}/`);
      expect(home.status).toBe(200);
      expect(await home.text()).toMatch(/<script type="module"/);
      expect(readFileSync(path.join(dir, "ws/c1/t1/files/package-lock.json"),
        "utf8")).toMatch(/lockfileVersion/);
    } finally { await s.close(); }
  }, 600_000);
});
