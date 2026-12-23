// The GPU studio runner against a fake studio.
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderSceneRemote, remoteRefusal } from "../src/render/remote";
import { packshotSet } from "../src/render/sets";
import type { ObjectSpec } from "../src/render/spec";

const box: ObjectSpec = { id: "box", product: { kind: "box",
  widthMm: 80, depthMm: 60, heightMm: 120 } };
const spec = () => packshotSet({ object: box, width: 512, height: 512,
  passes: ["beauty", "depth", "mask"] }, ["front"]);
const manifest = { name: "x", frames: [{ label: "front", files: {
  beauty: "front.png" } }], depth: { near: 1, far: 2, encoding: "e" },
seconds: 3 };
const png = Buffer.from([137, 80, 78, 71]);

function studio(status: object) {
  const sent: any[] = [];
  const f = (async (url: string, init?: RequestInit) => {
    const ok = (b: object) => new Response(JSON.stringify(b));
    if (init?.method === "POST") {
      sent.push(JSON.parse(String(init.body)));
      return ok({ id: "j1" });
    }
    expect(url).toContain("/status/j1");
    return ok(status);
  }) as typeof fetch;
  return { sent, f };
}
const done = { status: "COMPLETED", output: { ok: true, files: [
  { name: "front.png", kind: "image", data_b64: png.toString("base64") },
  { name: "manifest.json", kind: "text", text: JSON.stringify(manifest) },
] } };
const deps = (f: typeof fetch) => ({ endpointId: "e1", key: "k", fetch: f,
  sleep: async () => undefined });

describe("renderSceneRemote", () => {
  it("sends a valid blender job and writes the files", async () => {
    const s = studio(done);
    const dir = mkdtempSync(path.join(tmpdir(), "remote-"));
    const r = await renderSceneRemote(spec(), dir, deps(s.f));
    const job = s.sent[0].input;
    // the rules of studio_jobs.validate_blender
    expect(Object.keys(job).sort()).toEqual(
      ["args", "collect", "files", "kind", "script"]);
    expect(job.kind).toBe("blender");
    expect(job.script).toMatch(/^[A-Za-z0-9_][A-Za-z0-9_./-]*\.py$/);
    expect(job.script).not.toContain("..");
    expect(job.collect).toMatch(/^[A-Za-z0-9_][A-Za-z0-9_-]{0,39}$/);
    expect(job.args.length).toBeLessThanOrEqual(64);
    for (const a of job.args) {
      expect(a.length).toBeLessThanOrEqual(500);
      expect(a.startsWith("/") || a.includes("..")).toBe(false);
    }
    expect(Object.keys(job.files)).toEqual(["job.json"]);
    expect(job.files["job.json"].length).toBeLessThan(2_000_000);
    expect(JSON.parse(job.files["job.json"]).canvas.width).toBe(512);
    expect(readFileSync(path.join(dir, "front.png"))).toEqual(png);
    expect(existsSync(path.join(dir, "manifest.json"))).toBe(true);
    expect(r.manifest).toEqual(manifest);
  });

  it("fails with the studio's words", async () => {
    const s = studio({ status: "COMPLETED", output: { error:
      "RuntimeError: blender exited 1: boom" } });
    const dir = mkdtempSync(path.join(tmpdir(), "remote-"));
    await expect(renderSceneRemote(spec(), dir, deps(s.f)))
      .rejects.toThrow("blender exited 1: boom");
  });

  it("refuses a model file and an hdri before sending", () => {
    const m = { ...spec(), objects: [{ id: "m", model: "a.glb" }] };
    expect(remoteRefusal(m as never)).toContain("model file");
    const h = { ...spec(), background: { hdri: "/x.hdr" } };
    expect(remoteRefusal(h as never)).toContain("hdri");
  });
});

describe("a studio call with a problem", () => {
  const jobs = () => mkdtempSync(path.join(tmpdir(), "scene-jobs-"));
  const out = () => mkdtempSync(path.join(tmpdir(), "remote-"));

  it("gives up on a call that never answers", async () => {
    const hung = (() => new Promise(() => {})) as unknown as typeof fetch;
    await expect(renderSceneRemote(spec(), out(), { ...deps(hung),
      requestMs: 20 })).rejects.toThrow("timed out");
  });

  it("collects the job it sent when the status was lost", async () => {
    const dir = jobs();
    let posts = 0, down = true;
    const f = (async (_url: string, init?: RequestInit) => {
      if (init?.method === "POST") {
        posts++;
        return new Response('{"id":"j1"}');
      }
      if (down) throw new Error("socket hang up");
      return new Response(JSON.stringify(done));
    }) as typeof fetch;
    await expect(renderSceneRemote(spec(), out(), { ...deps(f),
      jobs: dir })).rejects.toThrow("hang up");
    down = false;
    const r = await renderSceneRemote(spec(), out(), { ...deps(f),
      jobs: dir });
    expect(r.manifest.name).toBe("x");
    expect(posts).toBe(1);
  });
});
