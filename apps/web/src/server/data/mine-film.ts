// 4xa: the website film's script on the job page. The client reads the
// whole script, then approves the version on their screen or asks for a
// change in their own words. Both go through the flow's own module
// (tools/lib/website-film-script.mjs), whose approval record is the one
// the social films use; nothing is paid for a film before it.
import { jobWaits } from "../talk-shut";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Seat } from "../seat";
import { no, seatFor, yes, type Result } from "./common";
import { orderOf, repo, type Order } from "./order-file";

type Env = Record<string, string | undefined>;
type Held = NonNullable<Order["filmScript"]>;
type Said = { ok: boolean; reason?: string };
type Flow = {
  approveFilmScript(file: string, n: number): Said;
  changeFilmScript(file: string, words: string): Said };

export type ScriptCard = { n: number; text: string;
  status: "open" | "changing" | "approved";
  /** Only the owner answers; a member reads. */
  canAct: boolean };

const flow = async (env: Env) => await import(/* webpackIgnore: true */
  pathToFileURL(path.join(repo(env), "tools/lib/website-film-script.mjs"))
    .href) as Flow;

const statusOf = (s: Held) => s.approved ? "approved"
  : s.change ? "changing" : "open";

/** The script of the job's own order; null while there is none. */
export async function scriptCard(seat: Seat, client: string, job: string,
  env: Env = process.env): Promise<Result<ScriptCard | null>> {
  // nothing to show asks nothing; the seat is checked before any of it
  // is handed over
  const got = orderOf(env, client, job);
  const held = got?.o.filmScript;
  if (!held) return yes(null);
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  if (await jobWaits(seat, s.value.ports.store, client, job)) {
    return yes(null);
  }
  return yes({ n: held.n, text: held.text, status: statusOf(held),
    canAct: (await seatFor(seat, client, ["client-owner"])).ok });
}

async function answer(seat: Seat, client: string, job: string, env: Env,
  act: (f: Flow, file: string) => Said): Promise<Result<true>> {
  const s = await seatFor(seat, client, ["client-owner"]);
  if (!s.ok) return s;
  const got = orderOf(env, client, job);
  if (!got) return no("no-order", "there is no website order to answer");
  const said = act(await flow(env), got.f);
  return said.ok ? yes(true)
    : no("refused", String(said.reason).slice(0, 200));
}

export const approveScript = (seat: Seat, client: string, job: string,
  n: number, env: Env = process.env) => answer(seat, client, job, env,
  (f, file) => f.approveFilmScript(file, n));

export const changeScript = (seat: Seat, client: string, job: string,
  words: string, env: Env = process.env) => answer(seat, client, job, env,
  (f, file) => f.changeFilmScript(file, words));
