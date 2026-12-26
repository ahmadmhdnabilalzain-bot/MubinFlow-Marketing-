// A build that failed to launch three times waits. "Try again" (a
// senior seat, team-decide.ts, or the team page) clears the count on the
// job's order file, and the runner takes it from there.
import fs from "node:fs";
import path from "node:path";
import { withFile } from "../../../tools/lib/file-lock.mjs";

type Env = Record<string, string | undefined>;
type Order = { jobNumber?: string;
  siteLaunch?: { failed?: { n?: number; why?: string } } };
/** As the launch counts them (site-deploy, launch/elsewhere.ts). */
const MOST = 3;

function read(env: Env, client: string, job: string) {
  const dir = env["MARKETING_ORDERS_DIR"];
  if (!dir || /[^\w.-]|\.\./.test(client)) return null;
  const file = path.resolve(dir, client, "order.json");
  try {
    const order = JSON.parse(fs.readFileSync(file, "utf8")) as Order;
    return order.jobNumber === job ? { file, order } : null;
  } catch { return null; }
}

export function launchHeld(client: string, job: string,
  env: Env = process.env): boolean {
  return (read(env, client, job)?.order.siteLaunch?.failed?.n ?? 0) >= MOST;
}

/** Why it waits, where it is more than three failures; else null. */
export function heldWhy(client: string, job: string,
  env: Env = process.env): string | null {
  return read(env, client, job)?.order.siteLaunch?.failed?.why ?? null;
}

export function askRetry(client: string, job: string,
  env: Env = process.env): boolean {
  const found = read(env, client, job);
  if (!found || !launchHeld(client, job, env)) return false;
  withFile(found.file, () => {
    const at = read(env, client, job)!;
    const { failed: _, ...rest } = at.order.siteLaunch!;
    const part = `${at.file}.${process.pid}.part`;
    fs.writeFileSync(part, `${JSON.stringify({ ...at.order,
      siteLaunch: rest }, null, 2)}\n`);
    fs.renameSync(part, at.file);
  });
  return true;
}
