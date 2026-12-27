// The web app a host starts beside itself. It never outlives the host:
// whatever ends the host, a crash included, takes the child's whole
// process group with it (the command runs under a shell).
import { spawn, type ChildProcess } from "node:child_process";

export function startWebChild(command: string,
  env: NodeJS.ProcessEnv): { child: ChildProcess; stop: () => void } {
  const child = spawn(command, { shell: true, stdio: "inherit", env,
    detached: true });
  const stop = () => {
    if (child.pid === undefined) return;
    try { process.kill(-child.pid, "SIGTERM"); } catch { /* gone */ }
  };
  process.once("exit", stop);
  return { child, stop };
}
