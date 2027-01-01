// A slot id comes again in a second order or month on records filed
// before ids were given once: each order's post takes its own file, and
// none takes another's.
import { describe, expect, it } from "vitest";
import { marketingMakePosts, marketingRecordAct }
  from "../../../src/marketing";
import { marketingPieceIdFor }
  from "../../../src/marketing/services/piece-id";
import { marketingIdsCheck }
  from "../../../src/marketing/services/toolhost-ids";
import { document, peopleRig } from "./people-kit";
import { createCited } from "./inputs-kit";

type R = Awaited<ReturnType<typeof peopleRig>>;
const SLOT = "rim_202702_001", KEY = "rim-202702-001";
const J1 = "C-0001-J001", J2 = "C-0001-J002";
const P2 = "2027-03-01-31d";
const SIGNED = { signOff: { by: "creative-director", date: "2026-12-05" } };
const RELEASED = { status: "released", clientApproval: { name:
  "Sam Owner", role: "founder", date: "2026-12-05", proof: "signed in" },
release: { by: "Sam Owner", date: "2026-12-05", level: 1 } };
const S = (r: R) => r.host.ports.store;

async function put(r: R, name: string, job: string, period?: string) {
  const d: any = document(name, r.client, name === "content-calendar"
    ? RELEASED : name === "copy-deliverable" ? SIGNED : {});
  const w = await createCited(S(r), r.client, { ...d,
    ...(name === "content-calendar" ? {} : { key: KEY }), jobNumber: job,
    ...(period ? { period } : {}) } as never);
  if (!w.ok) throw new Error(`${name}: ${w.message}`);
}
const made = async (r: R, job: string, period?: string) => {
  await put(r, "design-deliverable", job, period);
  await put(r, "copy-deliverable", job, period);
};
/** The export of one order, filed as the finishing tool files it. */
async function exported(r: R, job: string, n: number, file: string) {
  const piece = await marketingPieceIdFor(S(r), r.client, KEY,
    "video-deliverable", { jobNumber: job });
  const w = await marketingRecordAct(S(r), { client: r.client, piece,
    pass: "video-deliverable", n, act: "export", engine: "resolve",
    device: "t", machineMs: 1, file: `${r.client}/media/${file}`,
    docVersion: 1, work: job, profile: "instagram.carousel-item",
    outcome: "done", at: "2026-12-06T09:00:00Z" });
  expect(w.ok).toBe(true);
}
const posts = async (r: R) => ((await S(r).list(r.client, "post")) as any)
  .records.map((x: any) => [x.record.jobNumber,
    x.record.media.map((m: string) => m.split("/").pop()).join()])
  .sort();
const mine = async (r: R) => (await marketingMakePosts(S(r) as never,
  r.client)).filter((x) => x.slot === SLOT);

async function rigged() {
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

describe("two orders that share a slot number", () => {
  it("does not post the first order's file for the second", async () => {
    const r = await rigged();
    await made(r, J1);
    await exported(r, J1, 1, "a1.jpg");
    await put(r, "content-calendar", J2, P2);
    const out = await mine(r);
    expect(out.every((x) => x.post === undefined)).toBe(true);
    expect(out[0]!.why).toMatch(/another order's/);
    expect(await posts(r)).toEqual([]);
    await mine(r);
    const rows = (await S(r).list(r.client, "alarm")) as any;
    expect(rows.records.filter((x: any) =>
      String(x.record.subject).startsWith("order ")).length)
      .toBe(out.length);
  });

  it("posts each order's own file, the second too", async () => {
    const r = await rigged();
    await put(r, "content-calendar", J1);
    await made(r, J1);
    await exported(r, J1, 1, "a1.jpg");
    await mine(r);
    await put(r, "content-calendar", J2, P2);
    await made(r, J2, P2);
    await exported(r, J2, 1, "b2.jpg");
    await mine(r);
    expect(await posts(r)).toEqual([[J1, "a1.jpg"], [J2, "b2.jpg"]]);
  });

  it("does the same for two orders of one month", async () => {
    const r = await rigged();
    for (const [job, file] of [[J1, "a1.jpg"], [J2, "b2.jpg"]] as const) {
      await put(r, "content-calendar", job);
      await made(r, job);
      await exported(r, job, 1, file);
      await mine(r);
    }
    expect(await posts(r)).toEqual([[J1, "a1.jpg"], [J2, "b2.jpg"]]);
  });

  it("keeps one order whole where its calendar spans months",
    async () => {
      const r = await rigged();
      await put(r, "content-calendar", J1);
      await made(r, J1, P2);
      await exported(r, J1, 1, "a1.jpg");
      await mine(r);
      expect(await posts(r)).toEqual([[J1, "a1.jpg"]]);
    });
});

describe("an id is given once per client", () => {
  const check = async (r: R, job: string, period: string,
    ids: string[]) => {
    const d: any = document("content-calendar", r.client);
    const rows = ids.map((id) => ({ ...d.body.postSlots[0], id }));
    return marketingIdsCheck({ run: { client: r.client,
      task: { jobNumber: job, period } } } as never, S(r), { document: {
      ...d, body: { ...d.body, postSlots: rows } } } as never);
  };
  const filed = async () => {
    const r = await rigged();
    await put(r, "content-calendar", J1);
    const c: any = document("content-calendar", r.client);
    const ids: string[] = c.body.postSlots.map((s: any) => s.id);
    return { r, ids, period: c.period as string };
  };

  it("holds a rebuy that repeats one, naming the next free", async () => {
    const { r, ids, period } = await filed();
    const got: any = await check(r, J2, period, [SLOT]);
    const top = Math.max(...ids.filter((i) => i.startsWith("rim_202702_"))
      .map((i) => Number(i.slice(-3))));
    const free = `rim_202702_${String(top + 1).padStart(3, "0")}`;
    expect(got.message).toContain(SLOT);
    expect(got.message).toContain("given once");
    expect(got.message).toMatch(/use rim_202702_\d{3}/);
    expect(await check(r, J2, period, [free])).toBeNull();
  });

  it("holds the next month of the same order too", async () => {
    const { r } = await filed();
    expect(await check(r, J1, P2, [SLOT])).not.toBeNull();
  });

  it("lets a new version of one calendar keep its ids", async () => {
    const { r, ids, period } = await filed();
    expect(await check(r, J1, period, ids)).toBeNull();
  });
});
