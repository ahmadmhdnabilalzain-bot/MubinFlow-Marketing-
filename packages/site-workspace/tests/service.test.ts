import {
  mkdtempSync, readFileSync, rmSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { MarketingWorkspaceInput } from "@payroll/contract";
import { ALLOWED } from "../src/allowlist";
import { FakeRunner, plainSite } from "../src/fake-runner";
import { PreviewStore } from "../src/previews";
import { SiteWorkspace } from "../src/service";
import type { PackSource } from "../src/seed";

const LIMITS = { calls: 50, builds: 2, installs: 5, previews: 2 };
const STARTER: Record<string, string> = {
  "web-developer/templates/starter/index.html": "<div id=root></div>",
  "web-developer/templates/starter/src/main.tsx": "export {}",
  "web-developer/templates/starter/package.json": JSON.stringify({
    name: "s", dependencies: { react: ALLOWED.react![0] } }),
  "web-developer/templates/starter/hero.png": "PNG",
};
const BIN = Buffer.from([0, 255, 1, 2, 0, 128, 10, 13]);
const packs: PackSource = {
  files: (from) => {
    const rows = Object.keys(STARTER).filter((k) =>
      k.startsWith(`${from}/`)).map((k) => ({ rel: k.slice(from.length + 1),
      bytes: Buffer.byteLength(STARTER[k] as string) }));
    return rows.length ? rows : null;
  },
  read: (from, rel) => rel === "hero.png" ? BIN
    : Buffer.from(STARTER[`${from}/${rel}`] as string),
};
const ctx = { client: "c1", task: "t1" };

let dir: string;
let runner: FakeRunner;
let ws: SiteWorkspace;
const make = (r: FakeRunner, limits = LIMITS) => new SiteWorkspace({
  root: path.join(dir, "ws"), runner: r, packs, limits,
  previews: new PreviewStore({ root: path.join(dir, "pv"),
    baseUrl: "http://127.0.0.1:1" }) });
const act = (call: MarketingWorkspaceInput, c = ctx) => ws.act(c, call);

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), "sw-svc-"));
  runner = new FakeRunner(plainSite());
  ws = make(runner);
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

describe("the acts", () => {
  it("write, read, list and remove", async () => {
    expect(await act({ act: "write", path: "a.txt", content: "hi" }))
      .toMatchObject({ ok: true, n: 1, data: { written: "a.txt" } });
    expect(await act({ act: "read", path: "a.txt" })).toMatchObject({
      ok: true, data: { content: "hi" } });
    expect(await act({ act: "list" })).toMatchObject({ ok: true,
      data: { files: [{ path: "a.txt", bytes: 2 }],
        held: { files: 1, bytes: 2 } } });
    expect(await act({ act: "remove", path: "a.txt" })).toMatchObject({
      ok: true });
    expect(await act({ act: "read", path: "a.txt" })).toMatchObject({
      ok: false, code: "not-found" });
  });
  it("refuse a path that leaves the workspace", async () => {
    for (const p of ["../x", "/etc/passwd", "a/../../b"]) {
      expect(await act({ act: "write", path: p, content: "x" }))
        .toMatchObject({ ok: false, code: "bad-input" });
    }
  });
  it("seed a starter byte for byte, binaries too", async () => {
    const r = await act({ act: "seed",
      from: "web-developer/templates/starter" });
    expect(r).toMatchObject({ ok: true, data: { skipped: [] } });
    expect(r.ok && (r.data.copied as string[]).sort()).toEqual(
      ["hero.png", "index.html", "package.json", "src/main.tsx"]);
    expect(readFileSync(path.join(dir, "ws/c1/t1/files/hero.png")))
      .toEqual(BIN);
    expect(await act({ act: "seed", from: "web-developer/nothing" }))
      .toMatchObject({ ok: false, code: "not-found" });
    expect(await act({ act: "seed", from: "../etc" })).toMatchObject({
      ok: false, code: "bad-input" });
  });
  it("seed into a folder", async () => {
    await act({ act: "seed", from: "web-developer/templates/starter",
      to: "app" });
    expect(await act({ act: "read", path: "app/src/main.tsx" }))
      .toMatchObject({ ok: true });
  });
});

describe("install, build, preview", () => {
  it("run the whole way to a preview id", async () => {
    await act({ act: "seed", from: "web-developer/templates/starter" });
    const i = await act({ act: "install", packages: [{ name: "vite",
      version: ALLOWED.vite![0] as string }] });
    expect(i).toMatchObject({ ok: true, data: { status: "installed" } });
    expect(runner.jobs[0]).toMatchObject({ phase: "install",
      timeoutSec: 300 });
    const pkg = JSON.parse(readFileSync(path.join(dir,
      "ws/c1/t1/files/package.json"), "utf8"));
    expect(pkg.devDependencies).toEqual({ vite: ALLOWED.vite![0] });
    expect(pkg.dependencies).toEqual({ react: ALLOWED.react![0] });
    expect(await act({ act: "build" })).toMatchObject({ ok: true,
      data: { status: "built" } });
    const p = await act({ act: "preview" });
    expect(p.ok && p.data.preview).toMatch(/^pv_[0-9a-f]{24}$/);
    const id = (p.ok ? p.data.preview : "") as string;
    expect(ws.resolvePreview("c1", "t1", id)).toEqual({
      baseUrl: `http://127.0.0.1:1/${id}/` });
    expect(ws.resolvePreview("c2", "t1", id)).toBeNull();
    expect(ws.resolvePreview("c1", "t2", id)).toBeNull();
  });
  it("refuse a package off the allowlist, GSAP above all", async () => {
    for (const name of ["gsap", "left-pad"]) {
      expect(await act({ act: "install", packages: [{ name,
        version: "1.0.0" }] })).toMatchObject({ ok: false,
        code: "refused" });
    }
    expect(await act({ act: "install", packages: [{ name: "vite",
      version: "8.0.0" }] })).toMatchObject({ ok: false, code: "refused" });
    expect(runner.jobs).toHaveLength(0);
  });
  it("refuse an install over a package.json that names others", async () => {
    await act({ act: "write", path: "package.json", content:
      JSON.stringify({ dependencies: { evil: "1.0.0" } }) });
    expect(await act({ act: "install", packages: [] })).toMatchObject({
      ok: false, code: "refused" });
    expect(runner.jobs).toHaveLength(0);
  });
  it("need a package.json, an install, and a build", async () => {
    expect(await act({ act: "install", packages: [] })).toMatchObject({
      ok: false, code: "not-ready" });
    expect(await act({ act: "build" })).toMatchObject({ ok: false,
      code: "not-ready" });
    expect(await act({ act: "preview" })).toMatchObject({ ok: false,
      code: "not-ready" });
  });
  it("tell a failed build with its log, as data", async () => {
    const bad = make(new FakeRunner((j) => {
      plainSite()(j);
      if (j.phase === "build") return { ok: false, exitCode: 1,
        output: "x".repeat(10_000) + "error: no entry" };
    }));
    await bad.act(ctx, { act: "install", packages: [{ name: "vite",
      version: ALLOWED.vite![0] as string }] });
    const r = await bad.act(ctx, { act: "build" });
    expect(r).toMatchObject({ ok: true, data: { status: "failed",
      exitCode: 1 } });
    expect(r.ok && (r.data.log as string).length).toBeLessThan(6_100);
    expect(r.ok && r.data.log).toMatch(/error: no entry$/);
  });
  it("tell a build that made no index.html", async () => {
    const odd = make(new FakeRunner((j) => {
      if (j.phase === "install") plainSite()(j);
    }));
    await odd.act(ctx, { act: "install", packages: [{ name: "vite",
      version: ALLOWED.vite![0] as string }] });
    expect(await odd.act(ctx, { act: "build" })).toMatchObject({ ok: true,
      data: { status: "failed" } });
  });
});

describe("limits", () => {
  it("count calls, failed ones too", async () => {
    const small = make(runner, { calls: 3, builds: 1, installs: 1,
      previews: 1 });
    const read = { act: "read", path: "x" } as const;
    await small.act(ctx, read);
    await small.act(ctx, read);
    await small.act(ctx, read);
    expect(await small.act(ctx, read)).toMatchObject({ ok: false,
      code: "over-quota", message: expect.stringMatching(/3 of 3/) });
  });
  it("hold the builds apart from the calls", async () => {
    const small = make(runner, { calls: 9, builds: 1, installs: 1,
      previews: 1 });
    await small.act(ctx, { act: "build" });
    expect(await small.act(ctx, { act: "build" })).toMatchObject({
      ok: false, code: "over-quota", message: expect.stringMatching(
        /1 of 1 builds/) });
    await small.act(ctx, { act: "install", packages: [] });
    expect(await small.act(ctx, { act: "install", packages: [] }))
      .toMatchObject({ code: "over-quota" });
  });
  it("keep the count after a restart, and per task", async () => {
    const a = make(runner, { calls: 1, builds: 1, installs: 1, previews: 1 });
    await a.act(ctx, { act: "list" });
    const b = make(runner, { calls: 1, builds: 1, installs: 1, previews: 1 });
    expect(await b.act(ctx, { act: "list" })).toMatchObject({
      code: "over-quota" });
    expect(await b.act({ client: "c1", task: "t2" }, { act: "list" }))
      .toMatchObject({ ok: true });
  });
  it("hold the size of the workspace", async () => {
    const r = await act({ act: "write", path: "big.txt",
      content: "x".repeat(450_000) });
    expect(r).toMatchObject({ ok: false, code: "over-size" });
  });
});

describe("isolation", () => {
  it("gives each client and task its own folder", async () => {
    await act({ act: "write", path: "a.txt", content: "one" });
    expect(await act({ act: "read", path: "a.txt" }, { client: "c2",
      task: "t1" })).toMatchObject({ ok: false, code: "not-found" });
  });
  it("refuses an id that is not a folder name", async () => {
    expect(await ws.act({ client: "../c", task: "t" }, { act: "list" }))
      .toMatchObject({ ok: false, code: "bad-input" });
  });
  it("does not follow a link a build left in the workspace", async () => {
    await act({ act: "write", path: "a.txt", content: "x" });
    writeFileSync(path.join(dir, "secret"), "secret");
    const { symlinkSync } = await import("node:fs");
    symlinkSync(dir, path.join(dir, "ws/c1/t1/files/out"));
    expect(await act({ act: "read", path: "out/secret" })).toMatchObject({
      ok: false, code: "refused" });
  });
  it("runs the acts of one workspace one at a time", async () => {
    let live = 0;
    let most = 0;
    const slow: SiteWorkspace = make({ jobs: [], run: async () => {
      live += 1; most = Math.max(most, live);
      await new Promise((r) => setTimeout(r, 15));
      live -= 1;
      return { ok: true, exitCode: 0, timedOut: false, output: "" };
    } } as unknown as FakeRunner);
    await Promise.all([1, 2, 3].map(() => slow.act(ctx,
      { act: "install", packages: [{ name: "vite",
        version: ALLOWED.vite![0] as string }] })));
    expect(most).toBe(1);
  });
});

describe("a starter with a lockfile", () => {
  const LOCK = (resolved = `https://registry.npmjs.org/react/-/react-${
    ALLOWED.react![0]}.tgz`,
    deps: object = { react: ALLOWED.react![0] }) => JSON.stringify({
    lockfileVersion: 3, packages: { "": { dependencies: deps },
      "node_modules/react": { version: ALLOWED.react![0], resolved,
        integrity: "sha512-x" } } });
  const put = (lock: string) => act({ act: "seed", from: "x/y" });
  const withLock = (lock: string) => {
    STARTER["x/y/package.json"] = STARTER[
      "web-developer/templates/starter/package.json"] as string;
    STARTER["x/y/package-lock.json"] = lock;
  };
  it("is installed from the lock, exactly (npm ci)", async () => {
    withLock(LOCK());
    await put(LOCK());
    expect(await act({ act: "install", packages: [] })).toMatchObject({
      ok: true, data: { status: "installed", from: "lockfile" } });
    expect(runner.jobs[0]?.phase).toBe("ci");
  });
  it("is installed with npm install when a package is added", async () => {
    withLock(LOCK());
    await put(LOCK());
    await act({ act: "install", packages: [{ name: "vite",
      version: ALLOWED.vite![0] as string }] });
    expect(runner.jobs[0]?.phase).toBe("install");
  });
  it("is refused if it names a package from outside the registry",
    async () => {
      for (const bad of ["git+https://evil.example/x.git",
        "https://evil.example/x.tgz", "file:../x"]) {
        withLock(LOCK(bad));
        await put(LOCK(bad));
        expect(await act({ act: "install", packages: [] })).toMatchObject({
          ok: false, code: "refused" });
      }
      expect(runner.jobs).toHaveLength(0);
    });
  it("is refused when inBundle hides an address off the registry",
    async () => {
      const bad = JSON.parse(LOCK("https://evil.example/x.tgz"));
      bad.packages["node_modules/react"].inBundle = true;
      withLock(JSON.stringify(bad));
      await put("");
      expect(await act({ act: "install", packages: [] })).toMatchObject({
        ok: false, code: "refused" });
    });
  it("is refused when a shrinkwrap would be read instead", async () => {
    withLock(LOCK());
    STARTER["x/y/npm-shrinkwrap.json"] = LOCK("https://evil.example/x.tgz");
    await put(LOCK());
    expect(await act({ act: "install", packages: [] })).toMatchObject({
      ok: false, code: "refused" });
    delete STARTER["x/y/npm-shrinkwrap.json"];
  });
  it("is refused beside a package.json that names others", async () => {
    withLock(LOCK());
    STARTER["x/y/package.json"] = JSON.stringify({
      dependencies: { "left-pad": "1.3.0" } });
    await put(LOCK());
    expect(await act({ act: "install", packages: [] })).toMatchObject({
      ok: false, code: "refused" });
  });
});

describe("the size of a starter", () => {
  it("refuses a file over 8 MB and a starter over 20 MB", async () => {
    const big = (n: number, count: number): PackSource => ({
      files: () => Array.from({ length: count }, (_, i) => ({
        rel: `m${i}.glb`, bytes: n })),
      read: () => Buffer.alloc(1) });
    for (const [n, count] of [[8_000_001, 1], [7_000_000, 3]] as const) {
      const w = new SiteWorkspace({ root: path.join(dir, `w${n}`), runner,
        packs: big(n, count), limits: LIMITS, previews: new PreviewStore({
          root: path.join(dir, "p"), baseUrl: "http://x" }) });
      expect(await w.act(ctx, { act: "seed", from: "a/b" })).toMatchObject({
        ok: false, code: "over-size" });
    }
  });
});
