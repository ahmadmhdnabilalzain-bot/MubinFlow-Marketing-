import { describe, expect, it } from "vitest";
import {
  containerName, DOCKER_DEFAULTS, DockerRunner, dockerArgs,
  type Exec,
} from "../src/docker-runner";
import type { BuildJob } from "../src/runner";

const job = (phase: "install" | "build"): BuildJob => ({ phase,
  dir: "/data/ws/c1/t1/files", timeoutSec: 60, label: "c1-t1" });
const noHand = () => undefined;
const after = (a: string[], flag: string) => a[a.indexOf(flag) + 1];

describe("the docker arguments", () => {
  const build = dockerArgs(DOCKER_DEFAULTS, job("build"), "sw-x");
  const install = dockerArgs(DOCKER_DEFAULTS, job("install"), "sw-x");
  it("hold the job in: plain user, read-only root, no powers, limits", () => {
    for (const a of [build, install]) {
      expect(after(a, "--user")).toBe("1000:1000");
      expect(a).toContain("--read-only");
      expect(after(a, "--cap-drop")).toBe("ALL");
      expect(after(a, "--security-opt")).toBe("no-new-privileges");
      expect(after(a, "--cpus")).toBe("2");
      expect(after(a, "--memory")).toBe("2048m");
      expect(after(a, "--pids-limit")).toBe("512");
      expect(a).toContain("--rm");
      expect(a).not.toContain("--privileged");
      expect(a).not.toContain("--network=host");
    }
  });
  it("mount the workspace and nothing else", () => {
    for (const a of [build, install]) {
      const vols = a.flatMap((x, i) => x === "-v" ? [a[i + 1]] : []);
      expect(vols).toEqual(["/data/ws/c1/t1/files:/work:rw"]);
    }
  });
  it("give the build no network and the install the npm one", () => {
    expect(after(build, "--network")).toBe("none");
    expect(after(install, "--network")).toBe("site-workspace-npm");
    expect(install).toContain(
      "npm_config_registry=https://registry.npmjs.org/");
    expect(build.join(" ")).not.toContain("npm_config_registry");
  });
  it("pass no environment of the platform", () => {
    const envs = [build, install].flatMap((a) => a.flatMap((x, i) =>
      x === "-e" ? [a[i + 1]] : []));
    for (const e of envs) {
      expect(e).toMatch(
        /^(HOME|npm_config_cache|CI|NO_COLOR|npm_config_registry)=/);
    }
    expect(build).not.toContain("--env-file");
  });
  it("run the fixed command of the phase, in the image", () => {
    expect(install.slice(install.indexOf("node:22-slim")))
      .toEqual(["node:22-slim", "npm", "install", "--ignore-scripts",
        "--no-audit", "--no-fund", "--no-update-notifier",
        "--save-exact"]);
    expect(build.slice(build.indexOf("node:22-slim") + 1)[0])
      .toBe("./node_modules/.bin/vite");
  });
  it("never run as root", () => {
    for (const user of ["0:0", "0", "root"]) {
      expect(() => dockerArgs({ ...DOCKER_DEFAULTS, user }, job("build"),
        "n")).toThrow(/root/);
    }
  });
  it("name the container safely", () => {
    expect(containerName("a/b c;rm", 5)).toBe("sw-a-b-c-rm-5");
  });
});

describe("the docker runner", () => {
  it("reports a clean exit as ok", async () => {
    const seen: string[][] = [];
    const exec: Exec = (_c, a) => { seen.push(a);
      return Promise.resolve({ code: 0, out: "done", timedOut: false }); };
    const r = await new DockerRunner(DOCKER_DEFAULTS, exec, () => 1, noHand)
      .run(job("build"));
    expect(r).toEqual({ ok: true, exitCode: 0, timedOut: false,
      output: "done" });
    expect(seen).toHaveLength(1);
  });
  it("reports a failure with its output", async () => {
    const exec: Exec = () => Promise.resolve({ code: 1, out: "boom",
      timedOut: false });
    const r = await new DockerRunner(DOCKER_DEFAULTS, exec, () => 1, noHand)
      .run(job("build"));
    expect(r.ok).toBe(false);
    expect(r.output).toBe("boom");
  });
  it("kills a job that runs past its time", async () => {
    const calls: string[][] = [];
    const exec: Exec = (_c, a) => { calls.push(a);
      return Promise.resolve(a[0] === "run" ? { code: null, out: "",
        timedOut: true } : { code: 0, out: "", timedOut: false }); };
    const r = await new DockerRunner(DOCKER_DEFAULTS, exec, () => 7, noHand)
      .run(job("install"));
    expect(r.timedOut).toBe(true);
    expect(r.ok).toBe(false);
    expect(calls[1]?.slice(0, 2)).toEqual(["rm", "-f"]);
  });
});
