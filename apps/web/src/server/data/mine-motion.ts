// The client's choice of motion for the website (LEDGER 4lo, WL-6,
// WL-7): static, 3D or animated, made on the job page and written to
// the order file by the flow's own `motion` move, never by hand. Static
// never waits for a motion maker; 3D and animated are offered only when
// a motion maker is joined (`MARKETING_MOTION_MAKER=on`), otherwise the
// page says motion is not offered yet. The signed-in owner chooses.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Seat } from "../seat";
import { no, seatFor, yes, type Result } from "./common";

type Env = Record<string, string | undefined>;
export const MOTIONS = ["static", "3d", "animated"] as const;
export type Motion = typeof MOTIONS[number];

/** True when a motion maker is joined on this host. */
export const motionOffered = (env: Env = process.env) =>
  env["MARKETING_MOTION_MAKER"] === "on";

/** What the job page shows of the choice. */
export type MotionCard = { open: boolean; chosen: Motion | null;
  offered: Motion[]; motionOffered: boolean };

/** The repository root: named by the environment, else the working
 * folder or the one above it that holds the flow's tools. */
const repo = (env: Env) => [env["MARKETING_REPO_ROOT"], process.cwd(),
  path.resolve(process.cwd(), ".."), path.resolve(process.cwd(), "../..")]
  .find((d) => d && fs.existsSync(path.join(d,
    "tools/lib/visual-flow-moves.mjs"))) ?? process.cwd();
type Order = { client?: string; jobNumber?: string; picks?: unknown[];
  motion?: { motion?: Motion }; signed?: string[] };
const fileOf = (env: Env, client: string) => env["MARKETING_ORDERS_DIR"]
  ? path.resolve(env["MARKETING_ORDERS_DIR"], client, "order.json") : null;

/** The client's order file, when it is the job's own. */
function orderOf(env: Env, client: string, job: string) {
  const f = fileOf(env, client);
  if (!f || !fs.existsSync(f)) return null;
  let o: Order;
  try { o = JSON.parse(fs.readFileSync(f, "utf8")) as Order; }
  catch { return null; } // an unreadable file is no order: a refusal
  return o.jobNumber === job ? { f, o } : null;
}

/** The card of the job page: open once the pick is on the order and no
 * choice is made. */
export async function motionCard(seat: Seat, client: string, job: string,
  env: Env = process.env): Promise<Result<MotionCard>> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const got = orderOf(env, client, job);
  const on = motionOffered(env);
  const offered: Motion[] = on ? [...MOTIONS] : ["static"];
  if (!got) return yes({ open: false, chosen: null, offered,
    motionOffered: on });
  return yes({ open: (got.o.picks ?? []).length > 0 && !got.o.motion,
    chosen: got.o.motion?.motion ?? null, offered, motionOffered: on });
}

/** The client's choice, written through the flow's own `motion` move
 * (its checks and its keep): the client chooses, once. */
export async function chooseMotion(seat: Seat, client: string, job: string,
  motion: string, env: Env = process.env): Promise<Result<{ motion: Motion }>> {
  const s = await seatFor(seat, client, ["client-owner"]);
  return s.ok ? writeMotion(client, job, motion, env) : s;
}

/** The write itself, for a caller that has settled who the client is
 * (the page's action, the launch walk). */
export async function writeMotion(client: string, job: string,
  motion: string, env: Env = process.env):
Promise<Result<{ motion: Motion }>> {
  if (!(MOTIONS as readonly string[]).includes(motion)) {
    return no("invalid", "choose static, 3D or animated");
  }
  if (motion !== "static" && !motionOffered(env)) {
    return no("not-offered", "motion is not offered yet: the site is "
      + "made static");
  }
  const got = orderOf(env, client, job);
  if (!got) return no("no-order", "there is no website order to choose for");
  if (got.o.motion) return no("chosen", "the choice is made already");
  const mod = await import(/* webpackIgnore: true */ pathToFileURL(
    path.join(repo(env), "tools/lib/visual-flow-moves.mjs")).href) as {
    motion(file: string, choice: string): void };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "motion-"));
  const rec = path.join(dir, "choice.json");
  const lines: string[] = [];
  const log = console.log;
  try {
    fs.writeFileSync(rec, JSON.stringify({ motion, by: { name: "client",
      role: "client" }, at: new Date().toISOString() }));
    process.exitCode = 0;
    console.log = (...a: unknown[]) => { lines.push(a.join(" ")); };
    mod.motion(got.f, rec);
  } finally {
    console.log = log;
    fs.rmSync(dir, { recursive: true, force: true });
  }
  const refused = process.exitCode !== 0;
  process.exitCode = 0;
  return refused ? no("refused", lines.join("; ").slice(0, 200))
    : yes({ motion: motion as Motion });
}
