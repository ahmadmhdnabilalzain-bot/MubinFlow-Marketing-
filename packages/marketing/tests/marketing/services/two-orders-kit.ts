// One client with two orders, its signed work and its exports, filed as
// the services file them.
import { expect } from "vitest";
import { marketingMakePosts, marketingRecordAct }
  from "../../../src/marketing";
import { marketingPieceIdFor }
  from "../../../src/marketing/services/piece-id";
import { document, peopleRig } from "./people-kit";
import { createCited } from "./inputs-kit";

export type R = Awaited<ReturnType<typeof peopleRig>>;
export const SLOT = "rim_202702_001", KEY = "rim-202702-001";
export const J1 = "C-0001-J001", J2 = "C-0001-J002";
export const P1 = "2027-02-01-28d", P2 = "2027-03-01-31d";
const SIGNED = { signOff: { by: "creative-director", date: "2026-12-05" } };
const RELEASED = { status: "released", clientApproval: { name:
  "Sam Owner", role: "founder", date: "2026-12-05", proof: "signed in" },
release: { by: "Sam Owner", date: "2026-12-05", level: 1 } };
export const S = (r: R) => r.host.ports.store;

export async function put(r: R, name: string, job?: string,
  period?: string, more: object = {}) {
  const d: any = document(name, r.client, name === "content-calendar"
    ? RELEASED : name === "copy-deliverable"
      || name === "design-deliverable" ? SIGNED : {});
  const w = await createCited(S(r), r.client, { ...d,
    ...(name === "content-calendar" ? {} : { key: KEY }),
    ...(job ? { jobNumber: job } : {}),
    ...(period ? { period } : {}), ...more } as never);
  if (!w.ok) throw new Error(`${name}: ${w.message}`);
}
export const signedWork = async (r: R, job?: string, period?: string) => {
  await put(r, "design-deliverable", job, period);
  await put(r, "copy-deliverable", job, period);
};
/** An export, filed as the finishing tool files it; `work` undefined is
 * an act of the code before acts carried their order. */
export async function exported(r: R, of: { piece?: string; n?: number;
  work?: string | undefined; docVersion?: number; at?: string;
  key?: string },
  file: string) {
  const key = of.key ?? KEY;
  const piece = await marketingPieceIdFor(S(r), r.client, key,
    "video-deliverable", of.piece ? { jobNumber: of.piece } : undefined);
  const w = await marketingRecordAct(S(r), { client: r.client, piece,
    pass: "video-deliverable", n: of.n ?? 1, act: "export",
    engine: "resolve", device: "t", machineMs: 1,
    file: `${r.client}/media/${file}`, docVersion: of.docVersion ?? 1,
    ...(of.work ? { work: of.work } : {}),
    profile: "instagram.carousel-item", outcome: "done",
    at: of.at ?? "2026-12-06T09:00:00Z" });
  expect(w.ok ? "" : w.message).toBe("");
}
export const posts = async (r: R) => ((await S(r).list(r.client,
  "post")) as any).records.map((x: any) => [x.record.jobNumber ?? "-",
  x.record.media.map((m: string) => m.split("/").pop()).join()]).sort();
export const make = async (r: R) => (await marketingMakePosts(
  S(r) as never, r.client)).filter((x) => x.slot === SLOT);
export const rows = async (r: R, starts: string) => ((await S(r).list(
  r.client, "alarm")) as any).records.map((x: any) => x.record)
  .filter((a: any) => String(a.subject).startsWith(starts));

export async function rigged() {
  const r = await peopleRig();
  await S(r).create(r.client, "client-file", { client: r.client,
    number: "C-0001", strict: false,
    createdAt: "2026-12-01T09:00:00Z" } as never);
  for (const n of [1, 2]) {
    await S(r).create(r.client, "job", { client: r.client,
      number: `C-0001-J00${n}`, n, kind: "website", title: "Website",
      openedBy: { kind: "client", id: "u1" },
      openedAt: "2026-12-01T09:00:00Z" } as never);
  }
  return r;
}
