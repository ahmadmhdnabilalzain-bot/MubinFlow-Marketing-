// One slot of a client, on one day and channel, is posted once, by the
// order running then: a closed order makes and sends nothing more, and
// two orders side by side each post their own.
import { describe, expect, it } from "vitest";
import { marketingWorkerPayload }
  from "../../../src/marketing/services/worker-payload";
import { peopleRig } from "./people-kit";
import { paidOrder } from "./paid-kit";
import {
  exported, J1, J2, KEY, make, P1, posts, put, type R, rows, S,
  signedWork,
} from "./two-orders-kit";

async function rig(jobs: string[] = [J1, J2]) {
  const r = await peopleRig();
  await S(r).create(r.client, "client-file", { client: r.client,
    number: "C-0001", strict: false,
    createdAt: "2026-12-01T09:00:00Z" } as never);
  for (const [i, number] of jobs.entries()) {
    const order = `o-${i + 1}`;
    await paidOrder(r as never, { id: order, start: "2027-02-01",
      days: 28 });
    await S(r).create(r.client, "job", { client: r.client, number,
      n: i + 1, kind: "website", title: "Order", order,
      openedBy: { kind: "client", id: "u1" },
      openedAt: "2026-12-01T09:00:00Z" } as never);
  }
  return r;
}
const closed = (r: R) => S(r).create(r.client, "job-history", { client:
  r.client, jobNumber: J1, seq: 1, at: "2026-12-07T09:00:00Z",
  by: { kind: "system", id: "t" }, kind: "closed",
  what: "closed" } as never);
/** The second order, paid after the first closed. */
const boughtAfter = async (r: R) => {
  const got: any = await S(r).get(r.client, "signup-order", "o-2");
  await S(r).replace(r.client, "signup-order",
    { ...got.record, paidAt: "2026-12-08T09:00:00.000Z" }, got.version);
};
/** An order's calendar, its signed pieces and their exported file. */
async function whole(r: R, job: string, file: string) {
  await put(r, "content-calendar", job, P1);
  await signedWork(r, job, P1);
  await exported(r, { piece: job, work: job }, file);
}
const files = async (r: R) => (await posts(r)).map((p: string[]) => p[1]);

describe("an order closed", () => {
  it("leaves one post, the running order's", async () => {
    const r = await rig();
    await whole(r, J1, "a.png");
    await whole(r, J2, "b.png");
    await closed(r);
    await make(r);
    await make(r);
    expect(await posts(r)).toEqual([[J2, "b.png"]]);
  });

  it("keeps what was posted, and posts that day no more", async () => {
    const r = await rig();
    await whole(r, J1, "a.png");
    await make(r);
    const [one] = ((await S(r).list(r.client, "post")) as any).records;
    await S(r).replace(r.client, "post", { ...one.record, state: "public",
      platformPostId: "p-1" }, one.version);
    await closed(r);
    await boughtAfter(r);
    await whole(r, J2, "b.png");
    await make(r);
    expect(await files(r)).toEqual(["a.png"]);
  });

  it("sends nothing it had made once closed", async () => {
      const r = await rig();
      await whole(r, J1, "a.png");
      await make(r);
      const [a] = ((await S(r).list(r.client, "action")) as any).records
        .map((x: any) => x.record)
        .filter((x: any) => x.payload.type === "post");
      expect((await marketingWorkerPayload(S(r), a)).ok).toBe(true);
      await closed(r);
      expect(await marketingWorkerPayload(S(r), a))
        .toMatchObject({ ok: false, code: "order-ended" });
    });

  it("makes nothing from a closed order's calendar", async () => {
    const r = await rig();
    await whole(r, J1, "a.png");
    await closed(r);
    await make(r);
    expect(await posts(r)).toEqual([]);
  });
});

describe("two orders side by side", () => {
  it("each post their own piece", async () => {
    const r = await rig();
    await whole(r, J1, "a.png");
    await make(r);
    await whole(r, J2, "b.png");
    await make(r);
    expect(await posts(r)).toEqual([[J1, "a.png"], [J2, "b.png"]]);
  });
});

describe("a calendar with no job beside the order's own", () => {
  it.each([["both on file", false], ["the jobless one made first", true]])(
    "posts the file once: %s", async (_name, first) => {
      const r = await rig([J1]);
      await put(r, "content-calendar", undefined, P1);
      await signedWork(r, J1, P1);
      await exported(r, { work: J1 }, "a.png");
      if (first) await make(r);
      await put(r, "content-calendar", J1, P1);
      await make(r);
      await make(r);
      expect(await files(r)).toEqual(["a.png"]);
    });
});

describe("an export row", () => {
  it("closes once the piece it asked about is posted", async () => {
    const r = await rig();
    await put(r, "content-calendar", J1, P1);
    await signedWork(r, J1, P1);
    await exported(r, {}, "a.png");
    await make(r);
    const [asked] = await rows(r, "order export ");
    expect(asked.closedAt).toBeUndefined();
    await S(r).replace(r.client, "alarm", { ...asked, answer: {
      at: "2026-12-07T09:00:00.000Z", by: "account-manager",
      kind: "action", words: J1 } } as never, ((await S(r).get(r.client,
      "alarm", `${asked.kind}/${asked.subject}`)) as any).version);
    await make(r);
    expect(await files(r)).toEqual(["a.png"]);
    const [after] = await rows(r, "order export ");
    expect(after.closedAt).toBeDefined();
    expect(KEY).toBeTruthy();
  });
});
