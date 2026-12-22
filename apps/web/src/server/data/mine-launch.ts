// The client's two launch screens: the seat's own client only; the
// Identity port decides (the owner gives and removes access, the owner
// or a member reads).
import { loadServer } from "../load";
import type { Seat } from "../seat";
import { seatFor, yes, type Result } from "./common";

type Access = typeof import("../host-access");
const access = () => loadServer<Access>("host-access.ts");
export type LaunchView = Awaited<ReturnType<Access["launchView"]>>;
export type { AccessDone, AccessInput } from "../host-access";

/** The launch runs where the host has its staging account: the same
 * switch the runner reads. Off, the pages stay as they were. */
export const launchOn = () =>
  Boolean(process.env["MARKETING_SITE_STAGING_ACCOUNT_ID"]);

export async function launchOf(seat: Seat, client: string, job: string):
  Promise<Result<LaunchView>> {
  const s = await seatFor(seat, client, ["client-owner", "client-member"]);
  if (!s.ok) return s;
  return yes(await (await access()).launchView(s.value, client, job));
}

export async function giveAccess(seat: Seat, client: string, job: string,
  input: import("../host-access").AccessInput,
  api?: import("@payroll/marketing-site-deploy").Http) {
  const s = await seatFor(seat, client, ["client-owner"]);
  if (!s.ok) return { ok: false as const, code: s.code };
  return (await access()).giveAccess(s.value, seat, client, job, input,
    api);
}

export async function removeAccess(seat: Seat, client: string,
  job: string) {
  const s = await seatFor(seat, client, ["client-owner"]);
  if (!s.ok) return { ok: false as const, code: s.code };
  return (await access()).removeAccess(s.value, seat, client, job);
}
