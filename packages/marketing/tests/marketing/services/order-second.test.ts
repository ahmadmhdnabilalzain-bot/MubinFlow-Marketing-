// The client's orders are counted from its job records, never from the
// records being judged.
import { describe, expect, it } from "vitest";
import { marketingAnswerAlarm, marketingMine }
  from "../../../src/marketing/services";
import { marketingChangeWork }
  from "../../../src/marketing/services/piece-work";
import { document } from "./people-kit";
import { marketingOrderMeant }
  from "../../../src/marketing/services/which-order";
import {
  exported, J1, J2, KEY, make, P1, posts, put, R, rigged, rows, S,
  signedWork,
} from "./two-orders-kit";

const NOW = Date.now();
const calendar = (r: R, job?: string) => put(r, "content-calendar", job, P1);
const answer = (r: R, subject: string, words: string) =>
  marketingAnswerAlarm(S(r) as never, r.client, "talk-held", subject,
    new Date().toISOString(), "account-manager",
    { kind: "action", words });

/** Order 1's work from before it was named, and a calendar of order 2
 * naming the same slot. */
async function old(r: R) {
  await calendar(r);
  await signedWork(r, undefined, P1);
  await calendar(r, J2);
  await exported(r, { work: J1 }, "first.png");
}

describe("signed work that names no order", () => {
  it("is not posted for another order's calendar: one row", async () => {
    const r = await rigged();
    await old(r);
    await make(r);
    await make(r);
    expect(await posts(r)).toEqual([]);
    const asked = await rows(r, "order signed");
    expect(asked.map((a: any) => a.subject))
      .toEqual([`order signed ${KEY}`]);
    // dated when it was asked, and due after it
    expect(Date.parse(asked[0].raisedAt)).toBeGreaterThanOrEqual(NOW);
    expect(Date.parse(asked[0].answerBy)).toBeGreaterThan(NOW);
    // the held piece has that row and no second one about its post
    expect((await rows(r, "order ")).map((a: any) => a.subject))
      .toEqual([`order signed ${KEY}`]);
  });

  it("is posted for the order the answer names", async () => {
    const r = await rigged();
    // two orders' calendars hold the slot: one alone would say it
    await calendar(r, J1);
    await calendar(r, J2);
    await signedWork(r, undefined, P1);
    await exported(r, { work: J2 }, "its.png");
    await make(r);
    expect(await posts(r)).toEqual([]);
    const refused = await answer(r, `order signed ${KEY}`, "the second");
    expect(refused).toMatchObject({ ok: false });
    expect((refused as any).why).toContain(`${J1} or ${J2}`);
    const both = await answer(r, `order signed ${KEY}`, `${J1} or ${J2}`);
    expect(both).toMatchObject({ ok: false });
    expect((await rows(r, "order signed"))[0].answer).toBeUndefined();
    expect(await answer(r, `order signed ${KEY}`,
      `It is ${J2.toLowerCase()}.`)).toMatchObject({ ok: true });
    await make(r);
    expect(await posts(r)).toEqual([[J2, "its.png"]]);
  });
});

describe("an export that names no order", () => {
  it("is not given one by the version it was made from", async () => {
    const r = await rigged();
    await calendar(r, J1);
    await signedWork(r, J1, P1);
    await exported(r, {}, "whose.png");
    await make(r);
    expect(await posts(r)).toEqual([]);
    expect((await rows(r, "order export")).length).toBe(1);
  });
});

describe("a newer version that cannot be told", () => {
  it("is waited for and asked, never passed over", async () => {
    const r = await rigged();
    const row = (version: number, jobNumber?: string) => ({ jobNumber,
      envelope: { version } });
    expect(await marketingMine(S(r) as never, r.client, undefined,
      [row(1, J1), row(2)], { jobNumber: J1 })).toEqual([]);
    expect((await rows(r, "order work")).length).toBe(1);
  });
});

const TASK = "00000000-0000-4000-8000-0000000000aa";
it("a document sent back carries the job of the one on file",
  async () => {
    const r = await rigged();
    const { signOff: _s, ...envelope } =
      document("copy-deliverable", r.client, {}).envelope as any;
    await put(r, "copy-deliverable", J2, P1, { envelope: { ...envelope,
      status: "changes-requested" } });
    const work = await marketingChangeWork(S(r), { client: r.client,
      about: { type: "document", artifact: "copy-deliverable",
        version: 2, key: KEY, period: P1 } } as never, P1);
    expect(work.jobNumber).toBe(J2);
  });

const filing = async (r: R, task: object) => {
  const made = await S(r).create(r.client, "task", { id: TASK, client: r.client,
    agent: "social-media-manager", artifact: "content-calendar",
    step: "start", version: 1, period: P1, state: "queued", todo: "x",
    builtFrom: [], createdAt: "2027-02-01T00:00:00Z", ...task } as never);
  expect(made.ok).toBe(true);
  const env: any = { ports: r.host.ports, run: { client: r.client,
    task: { id: TASK, client: r.client, period: P1 } } };
  return { env, call: () => marketingOrderMeant(env, "artifact_submit",
    { client: r.client, document: { envelope: {
      artifact: "content-calendar", version: 1 } } }) };
};
const held = async (r: R) =>
  ((await S(r).get(r.client, "task", TASK)) as any).record;

describe("a task with no order filing a calendar", () => {
  it("asks which order, and the answer gives it one", async () => {
    const r = await rigged();
    const f = await filing(r, {});
    expect(await f.call()).toHaveProperty("refused");
    const [asked] = await rows(r, `which-order ${TASK}`);
    expect(asked.asked).toEqual([J1, J2]);
    await answer(r, asked.subject, J2);
    const meant: any = await f.call();
    expect(meant.env.run.task.jobNumber).toBe(J2);
    expect((await held(r)).jobNumber).toBe(J2);
  });
});
