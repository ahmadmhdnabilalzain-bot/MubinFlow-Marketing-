// Running ffmpeg and ffprobe. A stand-in `Run` is given to tests of
// the code around it; the real one is `nodeRun`.
import { execFile } from "node:child_process";

export type Ran = { code: number; out: Buffer; err: string };
export type Run = (cmd: string, args: string[]) => Promise<Ran>;

export const nodeRun: Run = (cmd, args) => new Promise((resolve) => {
  execFile(cmd, args, { encoding: "buffer", maxBuffer: 256 * 1024 * 1024 },
    (e, stdout, stderr) => {
      const code = e ? (typeof e.code === "number" ? e.code : 127) : 0;
      resolve({ code, out: stdout, err: stderr.toString("utf8") });
    });
});
