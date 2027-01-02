// What the job page shows of the scene chat (LEDGER 4rl, 4lc): whether
// the order has a scene to move and a seat to answer, the turns so far
// and the request waiting for the client's yes. The act is `sceneSay`
// on `jobAct`; this only reads.
import { jobWaits } from "../talk-shut";
import { marketingOrderTuneRead } from
  "../../../../../packages/site-editor/src/order-export";
import { marketingAdjustmentRefusal, marketingRoundsLeft } from
  "@payroll/marketing/marketing";
import { loadServer } from "../load";
import type { Seat } from "../seat";
import { seatFor, yes, type Result } from "./common";

type Change = typeof import("../job-change");
export type SceneTurn = { from: "client" | "agent"; text: string;
  files?: string[] };
export type SceneCard = { open: boolean; turns: SceneTurn[];
  pending: string | null;
  /** Rounds still left on the order. */
  left: number;
  /** Only the owner writes; a member reads. */
  canSay: boolean };

type Rec = { turns?: { from: "client" | "agent"; text: string }[];
  pending?: { request: string } };

/** The card: closed (nothing shown) when the order carries no scene,
 * no build is delivered or no seat can answer, so a client never meets
 * a form that fails. With no round left or the build approved it
 * reads, and the form is not offered. */
export async function sceneCard(seat: Seat, client: string, job: string,
  env: Record<string, string | undefined> = process.env):
Promise<Result<SceneCard>> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  const folder = await jobWaits(seat, s.value.ports.store, client, job)
    ? undefined : env["MARKETING_TUNE_FOLDER"];
  const order = folder
    ? await marketingOrderTuneRead(folder, client, job) : null;
  const ready = order
    && await (await loadServer<Change>("job-change.ts")).sceneReady();
  const why = ready ? await marketingAdjustmentRefusal(s.value.ports.store,
    client, job) : null;
  if (!ready || why?.code === "no-build") return yes({ open: false,
    turns: [], pending: null, left: 0, canSay: false });
  const g = await s.value.ports.store.get(client, "scene-chat", job);
  const rec = (g.ok ? g.record : null) as Rec | null;
  const owner = await s.value.ports.identity.require(seat.session, client,
    ["client-owner"]);
  const left = await marketingRoundsLeft(s.value.ports.store, client, job);
  return yes({ open: true, canSay: owner.ok && why === null, left,
    turns: (rec?.turns ?? []).map((t) => ({ from: t.from, text: t.text })),
    pending: rec?.pending?.request ?? null });
}
