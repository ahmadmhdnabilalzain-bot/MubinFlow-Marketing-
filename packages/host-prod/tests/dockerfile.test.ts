// The production image carries Chromium and Lighthouse, pinned, where
// the tools look for them: without them the website build's vitals gate
// and the QA gate cannot run in production. The test reads the file; the
// image is not built here.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync,
  writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
// @ts-expect-error plain module of the tools
import { CHROMES } from "../../../tools/lib/build-machine.mjs";

const docker = readFileSync(new URL("../deploy/Dockerfile", import.meta.url),
  "utf8").replace(/\\\n\s*/g, " ");
const lines = docker.split("\n").filter((l) => !l.startsWith("#"));
const body = lines.join("\n");

describe("production Dockerfile", () => {
  it("installs Chromium through the pinned Playwright, system libraries "
    + "included", () => {
    expect(body).toMatch(/^RUN .*playwright install --with-deps chromium/m);
  });
  it("puts the browsers where the tools expect them", () => {
    expect(body).toMatch(
      /^ENV PLAYWRIGHT_BROWSERS_PATH=\/opt\/pw-browsers$/m);
    const arg = body.match(/^ARG CHROMIUM=(\S+)$/m)?.[1];
    expect(arg).toBe(CHROMES[0]);
    expect(body).toMatch(/CHROME_PATH=\$CHROMIUM/);
    expect(body).toMatch(/MARKETING_SITE_CHROMIUM=\$CHROMIUM/);
    expect(body).toMatch(/MARKETING_STUDIO_CHROMIUM=\$CHROMIUM/);
  });
  it("names the Chromium build of the Playwright the lockfile pins", () => {
    const store = new URL("../../../node_modules/.pnpm/", import.meta.url);
    const dir = readdirSync(store).find((d) =>
      d.startsWith("playwright-core@1.63.0"))!;
    const file = new URL(
      `${dir}/node_modules/playwright-core/browsers.json`, store);
    const list = JSON.parse(readFileSync(file, "utf8")).browsers as
      { name: string; revision: string }[];
    const rev = list.find((b) => b.name === "chromium")!.revision;
    expect(CHROMES[0]).toContain(`chromium-${rev}`);
  });
  it("installs Lighthouse at one exact version", () => {
    const m = body.match(/npm install -g lighthouse@(\S+)/);
    expect(m, "Lighthouse is not installed").not.toBeNull();
    expect(m![1]).toMatch(/^\d+\.\d+\.\d+$/);
    expect(body).toMatch(/LIGHTHOUSE_BIN=\/usr\/local\/bin\/lighthouse/);
  });
  it("fails the image build when either tool is missing", () => {
    expect(body).toMatch(
      /^RUN test -x "\$CHROME_PATH".*"\$LIGHTHOUSE_BIN" --version/m);
    expect(body).toContain("node tools/build-machine-ready.mjs");
  });
  it("installs them after the dependencies, so Playwright is there", () => {
    expect(body.indexOf("pnpm install --frozen-lockfile"))
      .toBeLessThan(body.indexOf("playwright install"));
  });
  it("installs the libraries the sync and face measures load", () => {
    expect(body).toMatch(/apt-get install .*\blibegl1\b.*\blibgles2\b/);
  });
});

// Without these a live order stops at the Arabic gate (LEDGER 4vq).
describe("production Dockerfile, the Arabic checkers", () => {
  const setup = readFileSync(new URL(
    "../../../tools/arabic-tools-setup.sh", import.meta.url), "utf8");
  it("installs them with the pinned script, starting no server", () => {
    expect(body).toMatch(
      /^RUN ARABIC_TOOLS_INSTALL_ONLY=1 bash .*arabic-tools-setup\.sh/m);
    expect(setup).toContain("ARABIC_TOOLS_INSTALL_ONLY");
    expect(setup).toMatch(/camel-tools==1\.6\.0/);
  });
  it("says where they are, and that a host must have them", () => {
    for (const v of ["ARABIC_TOOLS_DIR=/opt/arabic-tools",
      "ARABIC_TOOLS_PYTHON=/opt/arabic-tools/venv/bin/python",
      "CAMELTOOLS_DATA=/opt/arabic-tools/camel_data",
      "LANGUAGETOOL_HEAP_MB=", "MARKETING_OUTSIDE_TOOLS=required"]) {
      expect(body).toContain(v);
    }
  });
  it("proves them at build with a wrong and a right line", () => {
    expect(body).toMatch(/^RUN .*node .*tools\/arabic-image-check\.mjs/m);
  });
  it("installs the other programs a live order spawns", () => {
    expect(body).toMatch(/apt-get install .*\bghostscript\b/);
    expect(body).toMatch(/apt-get install .*\bgit\b/);
    expect(body).toMatch(
      /npm install -g .*@anthropic-ai\/claude-code@\d+\.\d+\.\d+/);
  });
});

describe("production Dockerfile, what goes into the build", () => {
  it("keeps local packages, secrets and private notes out of it", () => {
    const ignore = readFileSync(
      new URL("../../../.dockerignore", import.meta.url), "utf8")
      .split("\n");
    for (const p of ["**/node_modules", "**/.env", "**/.env.*",
      "**/*.pem", "**/*.p12", "**/credentials.json", "lab/private",
      // a clone's remote address may carry a token
      "**/.git/config", "**/.git/logs", "**/.npmrc", "**/*.key",
      "**/.claude/settings.local.json"]) {
      expect(ignore).toContain(p);
    }
  });
  it("pins the large package the Arabic tools pull in", () => {
    const setup = readFileSync(new URL(
      "../../../tools/arabic-tools-setup.sh", import.meta.url), "utf8");
    expect(setup).toMatch(/pip install .*\btorch==\d+\.\d+\.\d+/);
  });
});

describe("production start", () => {
  it("leaves no package manager between the stop signal and the host", () => {
    const start = readFileSync(
      new URL("../deploy/start.sh", import.meta.url), "utf8");
    // pnpm ends on SIGTERM without waiting: the container went with it,
    // and a running step with the container
    expect(start).toMatch(/^exec node --import tsx src\/cli\.ts app$/m);
    expect(start).not.toMatch(/^[^#\n]*\bpnpm\b/m);
  });
});

describe("production start and the jobs folder", () => {
  const start = fileURLToPath(new URL("../deploy/start.sh",
    import.meta.url));
  // a stand-in `node` that says which jobs folder it was given
  const run = (jobs: string) => {
    const bin = mkdtempSync(path.join(tmpdir(), "start-"));
    writeFileSync(path.join(bin, "node"),
      '#!/bin/sh\necho "jobs=$MF_JOBS_ROOT"\n', { mode: 0o755 });
    return spawnSync("sh", [start], { encoding: "utf8", env: {
      PATH: `${bin}:${process.env["PATH"]}`, MF_JOBS_ROOT: jobs,
      MARKETING_ZIPS_DIR: path.join(bin, "zips"),
      MARKETING_BUILDS_DIR: path.join(bin, "builds") } });
  };
  it("makes the given folder and hands it to the host", () => {
    const dir = path.join(mkdtempSync(path.join(tmpdir(), "jobs-")), "j");
    const r = run(dir);
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toContain(`jobs=${dir}`);
    expect(existsSync(dir)).toBe(true);
  });
  it("does not start on a folder it cannot make, and names it", () => {
    const file = path.join(mkdtempSync(path.join(tmpdir(), "jobs-")), "f");
    writeFileSync(file, "");
    const r = run(path.join(file, "j"));
    expect(r.status).not.toBe(0);
    expect(r.stderr).toMatch(/MF_JOBS_ROOT.*not started/i);
    expect(r.stdout).not.toContain("jobs=");
  });
  it("does not start on a relative folder, and says so", () => {
    const r = run("jobs-here");
    expect(r.status).not.toBe(0);
    expect(r.stderr).toMatch(/MF_JOBS_ROOT.*absolute.*not started/i);
    expect(r.stdout).not.toContain("jobs=");
  });
  it("defaults to a folder the image keeps on a disk", () => {
    expect(readFileSync(start, "utf8"))
      .toContain("${MF_JOBS_ROOT:=/var/lib/marketing/jobs}");
    const image = readFileSync(new URL("../deploy/Dockerfile",
      import.meta.url), "utf8");
    expect(image).toMatch(/^VOLUME \[.*"\/var\/lib\/marketing\/jobs"/m);
  });
});

describe("production Dockerfile, pinned and unprivileged", () => {
  const read = (f: string) => readFileSync(
    new URL(`../../../${f}`, import.meta.url), "utf8");
  const pins = (f: string) => new Map(read(f).split("\n")
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => l.split("==") as [string, string]));
  it("ends as an ordinary user", () => {
    const users = [...body.matchAll(/^USER (\S+)$/gm)].map((m) => m[1]);
    expect(users.at(-1)).toBe("node");
  });
  it("pins the base image by its digest", () => {
    expect(body).toMatch(/^ARG NODE=sha256:[0-9a-f]{64}$/m);
    expect(body).toMatch(/^FROM node:22-trixie-slim@\$\{NODE\}$/m);
  });
  it("takes system packages from one dated snapshot, before the first "
    + "install", () => {
    expect(body).toMatch(/^ARG DEBIAN_SNAPSHOT=\d{8}T\d{6}Z$/m);
    expect(body.indexOf("snapshot.debian.org"))
      .toBeGreaterThan(0);
    expect(body.indexOf("snapshot.debian.org"))
      .toBeLessThan(body.indexOf("apt-get install"));
  });
  it("installs every venv under its full list of versions", () => {
    for (const f of ["rerank-constraints.txt", "media-constraints.txt"]) {
      expect(body).toContain(f);
      const list = pins(`packages/host-prod/deploy/${f}`);
      expect(list.size).toBeGreaterThan(10);
      for (const v of list.values()) expect(v).toMatch(/^\d/);
    }
    expect(read("tools/arabic-tools-setup.sh"))
      .toContain("arabic-tools-constraints.txt");
    expect(body).toMatch(/^COPY .*arabic-tools-constraints\.txt/m);
  });
  it("keeps the three media requirement files agreeing with each other "
    + "and with the full list", () => {
    const all = pins("packages/host-prod/deploy/media-constraints.txt");
    for (const f of ["tools/py", "packages/captions/py",
      "packages/video-tools/py"]) {
      for (const [name, v] of pins(`${f}/requirements.txt`)) {
        const got = all.get(name.replace(/\[.*\]/, ""));
        expect(got?.split("+")[0], `${f}: ${name}`).toBe(v);
      }
    }
  });
  it("uses processor-only torch, and no graphics card library", () => {
    const setup = read("tools/arabic-tools-setup.sh");
    expect(setup).toMatch(/download\.pytorch\.org\/whl\/cpu/);
    expect(body).toMatch(/download\.pytorch\.org\/whl\/cpu/);
    for (const f of ["tools/arabic-tools-constraints.txt",
      "packages/host-prod/deploy/media-constraints.txt"]) {
      expect([...pins(f).keys()].filter((n) => /^(nvidia|cuda)/.test(n)))
        .toEqual([]);
    }
    expect(pins("packages/host-prod/deploy/media-constraints.txt")
      .get("torch")).toMatch(/\+cpu$/);
  });
});

// The GPU image copies single Python files, so an import of a file it
// left behind only fails when the image is built.
describe("GPU studio Dockerfile", () => {
  const root = new URL("../../../", import.meta.url);
  const read = (f: string) => readFileSync(new URL(f, root), "utf8");
  const copied = read("engines/gpu-studio/Dockerfile")
    .replace(/\\\n\s*/g, " ")
    .split("\n").filter((l) => l.startsWith("COPY "))
    .flatMap((l) => l.split(/\s+/))
    .filter((w) => /^tools\/.+\.py$/.test(w));
  const localImports = (file: string) => [...read(file).matchAll(
    /^\s*(?:from\s+(\w+)[\w.]*\s+import\b|import\s+([\w., ]+))/gm)]
    .flatMap((m) => (m[1] ?? m[2]!).split(","))
    .map((n) => `tools/${n.trim().split(/[. ]/)[0]}.py`)
    .filter((f) => existsSync(new URL(f, root)));
  it("copies every local module its tools scripts import", () => {
    expect(copied).toContain("tools/rerank.py");
    // each copied file is checked, so imports of imports are too
    const missing = copied.flatMap(localImports)
      .filter((f) => !copied.includes(f));
    expect(missing).toEqual([]);
  });
});

describe("production start and the kept files", () => {
  const start = fileURLToPath(new URL("../deploy/start.sh",
    import.meta.url));
  const run = (name: string, value: string) => {
    const bin = mkdtempSync(path.join(tmpdir(), "start-"));
    writeFileSync(path.join(bin, "node"),
      `#!/bin/sh\necho "kept=$${name}"\n`, { mode: 0o755 });
    return spawnSync("sh", [start], { encoding: "utf8", env: {
      PATH: `${bin}:${process.env["PATH"]}`,
      MF_JOBS_ROOT: path.join(bin, "jobs"),
      MARKETING_ZIPS_DIR: path.join(bin, "zips"),
      MARKETING_BUILDS_DIR: path.join(bin, "builds"), [name]: value } });
  };
  it.each(["MARKETING_ZIPS_DIR", "MARKETING_BUILDS_DIR"])(
    "%s: handed on when absolute, refused when relative", (name) => {
      const dir = path.join(mkdtempSync(path.join(tmpdir(), "kept-")), "k");
      const ok = run(name, dir);
      expect(ok.status, ok.stderr).toBe(0);
      expect(ok.stdout).toContain(`kept=${dir}`);
      const no = run(name, "kept-here");
      expect(no.status).not.toBe(0);
      expect(no.stderr).toMatch(new RegExp(`${name}.*absolute`));
    });
});
