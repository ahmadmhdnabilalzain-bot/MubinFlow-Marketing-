// Run a Python job and read its last stdout line as JSON, whatever the
// job does: exit 2 with or without a JSON refusal, print rubbish, fail
// to start or run past its time. Every case ends as a VideoToolsError
// in words; nothing is thrown from inside an event handler.
import { spawn } from "node:child_process";
import { VideoToolsError } from "./run";

function lastLine(out: string): string {
  return out.trim().split("\n").pop() ?? "";
}

function parsed(line: string): unknown {
  try {
    return JSON.parse(line);
  } catch {
    return undefined;
  }
}

function answer(code: number, out: string, err: string): unknown {
  const line = lastLine(out);
  const json = parsed(line);
  if (code === 2) {
    const said = (json as { error?: unknown } | undefined)?.error;
    throw new VideoToolsError(typeof said === "string" ? said :
      `the job refused: ${(err.trim() || line).slice(-300)}`);
  }
  if (code !== 0) {
    throw new VideoToolsError(`the job failed: ${err.slice(-400)}`);
  }
  if (json === undefined) {
    throw new VideoToolsError("the job's answer was not JSON: "
      + `${line.slice(0, 200)}`);
  }
  return json;
}

export function runJob(python: string, script: string, args: string[],
  timeoutMs: number): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const p = spawn(python, [script, ...args]);
    let out = "";
    let err = "";
    let done = false;
    const end = (f: () => void) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      f();
    };
    const timer = setTimeout(() => {
      p.kill("SIGKILL");
      end(() => reject(new VideoToolsError("the job did not finish "
        + `within ${Math.round(timeoutMs / 1000)} s and was stopped`)));
    }, timeoutMs);
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", (e) => end(() => reject(new VideoToolsError(
      `the job could not be started with "${python}": ${e.message}`))));
    p.on("close", (code) => end(() => {
      try {
        resolve(answer(code ?? 1, out, err));
      } catch (e) {
        reject(e);
      }
    }));
  });
}
