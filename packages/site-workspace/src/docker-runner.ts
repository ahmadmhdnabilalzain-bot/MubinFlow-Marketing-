// The production runner: each job runs in a throwaway container of a
// slim Node image, as a plain user, with its CPU, memory, processes
// and time limited, a read-only root, and only the workspace folder
// mounted. The build has no network at all; the install reaches the
// npm registry only, through a docker network the operator made for
// that. No secret of the platform is in the container's environment:
// it is given the few variables written here, and nothing else.
import { lchownSync, readdirSync, lstatSync } from "node:fs";
import { spawn } from "node:child_process";
import path from "node:path";
import {
  COMMANDS, tail, type BuildJob, type BuildResult, type BuildRunner,
} from "./runner";

export type DockerConfig = {
  /** For example `node:22-slim`. */
  image: string;
  /** A docker network whose only way out is the npm registry. */
  installNetwork: string;
  registry: string;
  cpus: number;
  memoryMb: number;
  pids: number;
  /** `uid:gid` the job runs as; never root. */
  user: string;
  dockerBin: string;
};

export const DOCKER_DEFAULTS: DockerConfig = { image: "node:22-slim",
  installNetwork: "site-workspace-npm", registry: "https://registry.npmjs.org/",
  cpus: 2, memoryMb: 2048, pids: 512, user: "1000:1000",
  dockerBin: "docker" };

export type ExecResult = { code: number | null; out: string;
  timedOut: boolean };
/** Runs a command and collects its output; replaceable in tests. */
export type Exec = (cmd: string, args: string[], ms: number)
  => Promise<ExecResult>;

/** The name of a job's container: letters, digits, dashes. */
export const containerName = (label: string, now: number) =>
  `sw-${label.replace(/[^A-Za-z0-9]/g, "-").slice(0, 40)}-${now}`;

/** The arguments of `docker run` for one job. */
export function dockerArgs(c: DockerConfig, job: BuildJob,
  name: string): string[] {
  if (/^0(:|$)/.test(c.user) || c.user === "root") {
    throw new Error("the build never runs as root");
  }
  const install = job.phase !== "build";
  return ["run", "--rm", "--name", name, "--user", c.user, "--read-only",
    "--tmpfs", "/tmp:rw,nosuid,nodev,size=512m", "--cap-drop", "ALL",
    "--security-opt", "no-new-privileges", "--cpus", String(c.cpus),
    "--memory", `${c.memoryMb}m`, "--memory-swap", `${c.memoryMb}m`,
    "--pids-limit", String(c.pids),
    "--network", install ? c.installNetwork : "none",
    "-e", "HOME=/tmp", "-e", "npm_config_cache=/tmp/.npm",
    "-e", "CI=1", "-e", "NO_COLOR=1",
    ...(install ? ["-e", `npm_config_registry=${c.registry}`] : []),
    "-v", `${path.resolve(job.dir)}:/work:rw`, "-w", "/work",
    c.image, ...COMMANDS[job.phase]];
}

/** The real `Exec`: a child process with a clean environment (the
 * docker client needs only a path and where the daemon is). */
export const spawnExec: Exec = (cmd, args, ms) => new Promise((resolve) => {
  const env: Record<string, string> = {
    PATH: process.env.PATH ?? "/usr/bin:/bin" };
  if (process.env.DOCKER_HOST) env.DOCKER_HOST = process.env.DOCKER_HOST;
  // A cast, because apps that load Next.js types make NODE_ENV a
  // required key; the child is meant to get only these two variables.
  const p = spawn(cmd, args, { env: env as NodeJS.ProcessEnv,
    stdio: ["ignore", "pipe", "pipe"] });
  let out = "";
  let timedOut = false;
  const add = (b: Buffer) => { out = tail(out + b.toString("utf8"), 40_000); };
  p.stdout.on("data", add);
  p.stderr.on("data", add);
  const t = setTimeout(() => { timedOut = true; p.kill("SIGKILL"); }, ms);
  p.on("error", (e) => { clearTimeout(t); resolve({ code: null,
    out: `${out}\n${e.message}`, timedOut }); });
  p.on("close", (code) => { clearTimeout(t); resolve({ code, out,
    timedOut }); });
});

/** Hands the folder to the job's user when the host runs as root. */
function handOver(dir: string, user: string): void {
  if (process.getuid?.() !== 0) return;
  const [uid, gid] = user.split(":").map(Number) as [number, number];
  // Links are handed over as links and never followed: a build may
  // have left one that points at a file of the host.
  const walk = (d: string) => {
    lchownSync(d, uid, gid);
    for (const e of readdirSync(d)) {
      const p = path.join(d, e);
      const st = lstatSync(p);
      if (st.isDirectory()) walk(p); else lchownSync(p, uid, gid);
    }
  };
  walk(dir);
}

export class DockerRunner implements BuildRunner {
  private n = 0;
  constructor(private readonly c: DockerConfig = DOCKER_DEFAULTS,
    private readonly exec: Exec = spawnExec,
    private readonly now: () => number = Date.now,
    private readonly hand: (dir: string, user: string) => void = handOver) {}

  async run(job: BuildJob): Promise<BuildResult> {
    const name = containerName(job.label, this.now() + this.n++);
    this.hand(job.dir, this.c.user);
    const args = dockerArgs(this.c, job, name);
    const r = await this.exec(this.c.dockerBin, args,
      job.timeoutSec * 1000);
    if (r.timedOut) {
      await this.exec(this.c.dockerBin, ["rm", "-f", name], 20_000);
    }
    return { ok: r.code === 0 && !r.timedOut, exitCode: r.code,
      timedOut: r.timedOut, output: r.out };
  }
}
