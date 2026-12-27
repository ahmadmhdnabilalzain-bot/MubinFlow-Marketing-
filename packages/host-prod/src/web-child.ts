// The web app a host starts beside itself. It never outlives the host:
// whatever ends the host, a crash included, takes the child's whole
// process group with it (the command runs under a shell). A host killed
// outright runs nothing, so the shell watches it and ends the group,
// and the port is free for the next start.
import { spawn, type ChildProcess } from "node:child_process";

export function startWebChild(command: string,
  env: NodeJS.ProcessEnv): { child: ChildProcess; stop: () => void } {
  const watched = `(while kill -0 ${process.pid} 2>/dev/null; do sleep 1; `
    + `done; kill -TERM 0) &\nW=$!\n${command}\nS=$?\nkill $W\nexit $S`;
  const child = spawn(watched, { shell: true, stdio: "inherit", env,
    detached: true });
  const stop = () => {
    if (child.pid === undefined) return;
    try { process.kill(-child.pid, "SIGTERM"); } catch { /* gone */ }
  };
  process.once("exit", stop);
  return { child, stop };
}
