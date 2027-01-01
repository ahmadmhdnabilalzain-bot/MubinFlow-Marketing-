// A social order whose still waits for the client's own photo, through
// the real step loop, the file watch and the order rules: one reminder a
// day naming the file, and the close on the day of every other wait.
import { describe, expect, it } from "vitest";
import { marketingRecordUpload } from "@payroll/marketing/marketing";
import {
  combineWatches, runOrderRules,
} from "@payroll/marketing-site-deploy";
import {
  job, listed, rig, say, slot, walk, type Desk,
} from "../../marketing/tests/marketing/services/still-kit";
import { CLIENT } from "../../marketing/tests/marketing/services/m2a-kit";
import { clientFileWatch } from "../src/client-file-watch";

const HOUR = 3_600_000;

function memory() {
  const rows = new Map<string, unknown>();
  return { rows,
    get: async (c: string, k: string) => rows.get(`${c} ${k}`) ?? null,
    put: async (c: string, k: string, v: unknown) => {
      rows.set(`${c} ${k}`, v);
    },
    list: async () => [] };
}

describe("an order waiting for the client's own photo", () => {
  it("is reminded daily by the file's name, then closed on day 30",
    async () => {
      const r = await rig(2);
      await walk(r);
      await job(r);
      const records = memory();
      const store = r.ports.store;
      const watch = combineWatches([clientFileWatch(store)]);
      const [first] = await watch.facts(CLIENT);
      expect(first).toMatchObject({ waiting: true, paid: true });
      const start = Date.parse(first!.waitingSince);
      let hour = 24;
      const now = () => new Date(start + hour * HOUR).toISOString();
      const run = () => runOrderRules({ store, now } as never, CLIENT,
        watch, records as never);
      const sent = async (reason: string) => {
        const got = await store.list(CLIENT, "client-message");
        return (got.ok ? got.records.map((x) => x.record as {
          reason: string; text: { en: string } }) : [])
          .filter((m) => m.reason === reason);
      };
      for (; hour < 30 * 24; hour++) await run();
      const nudges = await sent("client-reminder");
      expect(nudges).toHaveLength(29);
      expect(nudges[0]!.text.en)
        .toContain("send us your file photo-002.jpg");
      expect(await sent("order-closed")).toEqual([]);
      await run();
      const closed = await sent("order-closed");
      expect(closed).toHaveLength(1);
      expect(closed[0]!.text.en).toContain("send us your file photo-002.jpg");
      expect(await watch.facts(CLIENT)).toEqual([]);
      say(`no photo: ${nudges.length} daily reminders, then closed: `
        + closed[0]!.text.en);
    }, 600_000);
});

describe("silence is the client's own (LEDGER 4rg)", () => {
  it("a word from them restarts the thirty days, reminders go on",
    async () => {
      const r = await rig(2);
      await walk(r);
      await job(r);
      const watch = clientFileWatch(r.ports.store);
      const before = (await watch.facts(CLIENT))[0]!;
      const said = "2026-12-26T09:00:00.000Z";
      const wrote = await r.ports.store.create(CLIENT, "job-history", {
        client: CLIENT, jobNumber: "C-0001-J001", seq: 1,
        kind: "follow-up", at: said, by: { kind: "client", id: "u1" },
        ref: "m1", what: "I will send it next week" } as never);
      expect(wrote.ok ? "" : wrote.message).toBe("");
      const after = (await watch.facts(CLIENT))[0]!;
      expect(after.lastClientActionAt).toBe(said);
      expect(after.waitingSince).toBe(before.waitingSince);
      expect(after.waiting).toBe(true);
    }, 600_000);
});

/** Two photos owed (slots 002 and 004), and a job to remind on. */
async function owing(desk: Desk = new Map()) {
  const r = await rig(4, false, desk);
  await walk(r);
  await job(r);
  const watch = clientFileWatch(r.ports.store);
  const owes = async () => (await watch.facts(CLIENT))[0]?.owes?.en;
  const send = async (name: string) => {
    const got = await marketingRecordUpload(r.ports.store, {
      client: CLIENT, jobNumber: "C-0001-J001", name,
      bytes: new TextEncoder().encode(name), at: "2026-12-07T09:00:00Z" });
    expect(got.ok).toBe(true);
    // the seat reads after the file has come
    r.host.test.clock.set("2026-12-07T10:00:00.000Z");
  };
  const designs = async () => (await listed(r, "document")).filter(
    (d: any) => d.envelope.artifact === "design-deliverable")
    .map((d: any) => d.key).sort();
  expect(await owes()).toBe(
    "send us your file photo-002.jpg, photo-004.jpg");
  return { r, watch, owes, send, designs };
}
const [one, two, three, four] = [0, 1, 2, 3].map((i) => slot(i).key);

describe("a file that has come is ours to read", () => {
  it("sent under another name: nothing counts, the seat names it",
    async () => {
      const desk: Desk = new Map([[two!, { file: "IMG_4471.jpg" }],
        [four!, { missing: "the photo of the second product" }]]);
      const { r, owes, send, designs } = await owing(desk);
      await send("IMG_4471.jpg");
      // ours: no reminder and no count
      expect(await owes()).toBeUndefined();
      await walk(r);
      expect(await designs()).toEqual([one, two, three]);
      expect(await owes()).toBe(
        "send us what is still needed: the photo of the second product");
      say("another name: read, named IMG_4471.jpg, designed");
    }, 600_000);
  it("two owed and one sent: asked again for the other alone", async () => {
    const { r, owes, send, designs } = await owing();
    await send("photo-002.jpg");
    expect(await owes()).toBeUndefined();
    await walk(r);
    expect(await designs()).toEqual([one, two, three]);
    expect(await owes()).toBe("send us what is still needed: "
      + "the photo photo-004.jpg has not come yet");
  }, 600_000);
  it.each([["a wrong file", "logo.png",
    "that is your logo: we need the photo of the product"],
  ["one that cannot be opened", "broken.jpg",
    "the file broken.jpg would not open: please send it again"]])(
    "%s: asked again in the seat's words", async (_n, name, words) => {
      const desk: Desk = new Map([[two!, { missing: words }],
        [four!, { missing: words }]]);
      const { r, owes, send, designs } = await owing(desk);
      await send(name);
      expect(await owes()).toBeUndefined();
      await walk(r);
      expect(await designs()).toEqual([one, three]);
      expect(await owes()).toBe(`send us what is still needed: ${words}`);
      say(`${name}: asked again: ${await owes()}`);
    }, 600_000);
  it("a plan that neither names a file nor says what is missing is "
    + "refused", async () => {
    // the seat keeps the asked name, with no words
    const desk: Desk = new Map([[two!, {}], [four!, {}]]);
    const { r, owes, send } = await owing(desk);
    await send("IMG_2.jpg");
    await walk(r);
    expect((await listed(r, "document")).filter((d: any) =>
      d.envelope.artifact === "production-plan"
      && d.envelope.version > 1)).toEqual([]);
    expect(await owes()).toBeUndefined();
  }, 600_000);
  it("a seat that does not answer: no reminder, one team row", async () => {
    const desk: Desk = new Map([[two!, "silent" as const],
      [four!, "silent" as const]]);
    const { r, owes, send } = await owing(desk);
    const before = (await listed(r, "alarm")).length;
    await send("IMG_1.jpg");
    await walk(r);
    await walk(r);
    expect(await owes()).toBeUndefined();
    const rows = (await listed(r, "alarm")).slice(before);
    // one row for each of the two plans, once
    expect(rows.map((a: any) => a.subject.split(" ")[0]))
      .toEqual(["held", "held"]);
    expect(rows[0].figures).toContain("the plan's seat did not finish");
    say(`silent seat: ${rows.length} team rows, one a plan, no reminder`);
  }, 600_000);
});
