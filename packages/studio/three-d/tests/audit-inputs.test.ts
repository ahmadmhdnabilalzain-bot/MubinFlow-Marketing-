import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { coffeeShot, parseGlb, resolveGlb, runpodBlenderRenderer,
  validateShot, type RunpodShotDeps } from "../src";
import { resolveType } from "../src/model-type";

const dir = () => mkdtempSync(path.join(tmpdir(), "au-"));

function glb(json: object): Buffer {
  const raw = Buffer.from(JSON.stringify(json));
  const body = Buffer.concat([raw, Buffer.alloc((4 - raw.length % 4) % 4,
    32)]);
  const head = Buffer.alloc(20);
  head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4);
  head.writeUInt32LE(20 + body.length, 8);
  head.writeUInt32LE(body.length, 12); head.writeUInt32LE(0x4e4f534a, 16);
  return Buffer.concat([head, body]);
}

describe("a supplied model", () => {
  it("carries its pictures inside", () => {
    expect(() => parseGlb(glb({ images: [{ uri: "http://a.test/x.png" }] })))
      .toThrow(/outside/);
    expect(() => parseGlb(glb({ images: [{ uri: "data:image/png;base64," }] })))
      .not.toThrow();
  });

  it("has nodes that form a tree", () => {
    const d = dir();
    writeFileSync(path.join(d, "m.glb"), glb({ scene: 0,
      scenes: [{ nodes: [0] }],
      nodes: [{ children: [1, 1] }, {}] }));
    expect(() => resolveGlb({ kind: "glb", file: "m.glb", size: 10,
      loop: false, rate: 1 } as never, d)).toThrow(/more than once/);
  });
});

describe("files a shot names", () => {
  it("keeps a font inside the asset folder", () => {
    expect(() => resolveType({ kind: "text", text: "a",
      font: "../x.ttf" } as never, dir())).toThrow(/not inside/);
  });

  it.each(["/etc/hosts", "../secret.png", "a/../../b.png",
    "http://a.test/x.png"])("keeps a texture inside: %s", (texture) => {
    const shot: any = coffeeShot({ width: 270, height: 480, seconds: 1 }, 1);
    shot.objects[0].material = { ...shot.objects[0].material, texture };
    expect(() => validateShot(shot)).toThrow(/inside the texture folder/);
  });
});

describe("a status read that fails", () => {
  const reply = (o: object, status = 200) => ({ ok: status < 300, status,
    text: async () => JSON.stringify(o) }) as unknown as Response;
  const PNG = Buffer.from([137, 80, 78, 71]).toString("base64");

  function stand(failures: number) {
    const urls: string[] = [];
    let left = failures;
    const d: RunpodShotDeps = { endpointId: "ep", key: "k", guard:
      () => undefined, sleep: async () => {},
    fetch: (async (url: string) => {
      urls.push(url);
      if (url.endsWith("/run")) return reply({ id: "j1" });
      if (url.includes("/cancel/")) return reply({});
      if (left-- > 0) return reply({}, 502);
      return reply({ status: "COMPLETED", output: { ok: true, files: [
        { name: "frame_0001.png", data_b64: PNG }] } });
    }) as unknown as typeof fetch };
    const go = () => runpodBlenderRenderer(d).render(coffeeShot(
      { width: 270, height: 480, seconds: 1 }, 1),
    { outDir: dir(), from: 1, to: 1 });
    return { urls, go };
  }

  it("is asked again while the job runs", async () => {
    const { urls, go } = stand(2);
    await expect(go()).resolves.toMatchObject({ engine: "blender" });
    expect(urls.filter((u) => u.endsWith("/run"))).toHaveLength(1);
  });

  it("cancels the job when it keeps failing", async () => {
    const { urls, go } = stand(99);
    await expect(go()).rejects.toThrow(/502/);
    expect(urls.some((u) => u.endsWith("/cancel/j1"))).toBe(true);
  });
});
