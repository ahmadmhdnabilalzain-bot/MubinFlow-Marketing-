// The production image carries Chromium and Lighthouse, pinned, where
// the tools look for them: without them the website build's vitals gate
// and the QA gate cannot run in production. The test reads the file; the
// image is not built here.
import { readdirSync, readFileSync } from "node:fs";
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
      "**/*.pem", "**/*.p12", "**/credentials.json", "lab/private"]) {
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
