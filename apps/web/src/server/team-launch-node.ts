// A restore that cannot be finished, closed by one of our team: the
// request is written on the job's order file and the runner, which
// keeps the launch's record, does the rest. Loaded by file address.
import fs from "node:fs";
import path from "node:path";

type Env = Record<string, string | undefined>;
type Order = { jobNumber?: string;
  siteLaunch?: { restore?: { pending?: boolean };
    closeRestore?: number } };

function read(env: Env, client: string, job: string) {
  const dir = env["MARKETING_ORDERS_DIR"];
  if (!dir || /[^\w.-]|\.\./.test(client)) return null;
  const file = path.resolve(dir, client, "order.json");
  try {
    const order = JSON.parse(fs.readFileSync(file, "utf8")) as Order;
    return order.jobNumber === job ? { file, order } : null;
  } catch { return null; }
}

/** Whether there is a restore to close, and it is not yet asked. */
export function restoreOpen(client: string, job: string,
  env: Env = process.env): boolean {
  const s = read(env, client, job)?.order.siteLaunch;
  return Boolean(s?.restore?.pending) && !s?.closeRestore;
}

export function askClose(client: string, job: string, now: number,
  env: Env = process.env): boolean {
  if (!restoreOpen(client, job, env)) return false;
  const at = read(env, client, job)!;
  const next = { ...at.order,
    siteLaunch: { ...at.order.siteLaunch, closeRestore: now } };
  const part = `${at.file}.${process.pid}.part`;
  fs.writeFileSync(part, `${JSON.stringify(next, null, 2)}\n`);
  fs.renameSync(part, at.file);
  return true;
}
