// The client's choice for the website (LEDGER 5bb, WL-6, WL-7): live 3D,
// film or 3D made in advance, made on the job page and written to the
// order file by the flow's own `motion` move, never by hand. Live 3D is
// made in the build and never waits for a motion maker; film and made 3D
// are offered only when the runner has a motion maker joined (the very
// answer it reads: the host's `websiteMakers`), and the owner has
// `MARKETING_MOTION_MAKER=on`; otherwise the page says so. A step that
// would stall is never offered to a paying client. The owner chooses.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Seat } from "../seat";
import { loadServer } from "../load";
import { no, seatFor, yes, type Result } from "./common";

type Env = Record<string, string | undefined>;
export const MOTIONS = ["live-3d", "film", "made-3d"] as const;
export type Motion = typeof MOTIONS[number];

type Makers = typeof import(
  "../../../../../packages/host-prod/src/website-makers");
const makers = () => loadServer<Makers>(
  "../../../../packages/host-prod/src/website-makers.ts");

/** True only when the runner has a motion maker joined: the owner's
 * switch is on and the host's website makers (read as the runner reads
 * them; `extra` is what a test or the wiring supplies) hold a joined
 * `website-motion` maker, not the named gap. Never from the switch
 * alone: the step would stall for a client who paid. */
export async function motionOffered(env: Env = process.env,
  extra: object = {}): Promise<boolean> {
  if (env["MARKETING_MOTION_MAKER"] !== "on") return false;
  try {
    return (await (await makers()).websiteMakers(env, extra))
      ?.motion === true;
  } catch { return false; }
}

/** The motions this host can offer: 3D made in advance only where it
 * can be rendered (Blender found). */
async function offeredMotions(env: Env, extra: object):
Promise<Motion[]> {
  if (!await motionOffered(env, extra)) return ["live-3d"];
  const made = await (await makers()).websiteMakers(env, extra);
  return MOTIONS.filter((m) => m !== "made-3d" || made?.made3d === true);
}

/** What the job page shows of the choice. */
export type MotionCard = { open: boolean; chosen: Motion | null;
  offered: Motion[]; motionOffered: boolean;
  /** Only the owner chooses; a member is told so, not shown a form. */
  canChoose: boolean };

/** The repository root: named by the environment, else the working
 * folder or the one above it that holds the flow's tools. */
const repo = (env: Env) => [env["MARKETING_REPO_ROOT"], process.cwd(),
  path.resolve(process.cwd(), ".."), path.resolve(process.cwd(), "../..")]
  .find((d) => d && fs.existsSync(path.join(d,
    "tools/lib/visual-flow-moves.mjs"))) ?? process.cwd();
type Order = { client?: string; job?: string; jobNumber?: string;
  picks?: unknown[]; motion?: { motion?: Motion }; signed?: string[] };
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

/** The choice on the order when it is still offered: a stored "static"
 * reads as not chosen, so the client is asked again (5bb). */
const chosenOf = (o?: Order): Motion | null => {
  const m = o?.motion?.motion;
  return MOTIONS.find((x) => x === m) ?? null;
};

/** The motion written on the job's own order file, if any. The caller
 * has already checked that the seat may read this client. */
export const chosenMotion = (client: string, job: string,
  env: Env = process.env): Motion | null =>
  chosenOf(orderOf(env, client, job)?.o);

/** The card of the job page: open once the pick is on the order and no
 * choice is made. */
export async function motionCard(seat: Seat, client: string, job: string,
  env: Env = process.env, extra: object = {}): Promise<Result<MotionCard>> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const got = orderOf(env, client, job);
  const offered = await offeredMotions(env, extra);
  const on = offered.length > 1;
  const canChoose = (await seatFor(seat, client, ["client-owner"])).ok;
  if (!got) return yes({ open: false, chosen: null, offered,
    motionOffered: on, canChoose });
  const chosen = chosenOf(got.o);
  return yes({ open: (got.o.picks ?? []).length > 0 && !chosen,
    chosen, offered, motionOffered: on,
    canChoose });
}

/** The client's choice, written through the flow's own `motion` move
 * (its checks and its keep): the client chooses, once. */
export async function chooseMotion(seat: Seat, client: string, job: string,
  motion: string, env: Env = process.env, extra: object = {}):
Promise<Result<{ motion: Motion }>> {
  const s = await seatFor(seat, client, ["client-owner"]);
  return s.ok
    ? writeMotion(client, job, motion, env, extra, seat.signer.name) : s;
}

/** The write itself, for a caller that has settled who the client is
 * (the page's action, the launch walk). */
export async function writeMotion(client: string, job: string,
  motion: string, env: Env = process.env, extra: object = {},
  who?: string): Promise<Result<{ motion: Motion }>> {
  if (!(MOTIONS as readonly string[]).includes(motion)) {
    return no("invalid", "choose live 3D, film or 3D made in advance");
  }
  const offered = motion === "live-3d" ? null
    : await offeredMotions(env, extra);
  if (offered && !offered.some((m) => m === motion)) {
    return no("not-offered", offered.length > 1
      ? "made 3D is not offered: choose live 3D or film"
      : "film and made 3D are not offered yet: the site is made with "
        + "live 3D");
  }
  const got = orderOf(env, client, job);
  if (!got) return no("no-order", "there is no website order to choose for");
  if (chosenOf(got.o)) return no("chosen", "the choice is made already");
  const mod = await import(/* webpackIgnore: true */ pathToFileURL(
    path.join(repo(env), "tools/lib/visual-flow-moves.mjs")).href) as {
    motion(file: string, choice: string): void };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "motion-"));
  const rec = path.join(dir, "choice.json");
  const lines: string[] = [];
  const log = console.log;
  try {
    // on our own site the owner is the customer (LEDGER 4xu), as at
    // the pick: the flow reads the choice as the owner's
    const role = got.o.job === "agency-only" ? "owner" : "client";
    fs.writeFileSync(rec, JSON.stringify({ motion, by: {
      name: who ?? role, role }, at: new Date().toISOString() }));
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
