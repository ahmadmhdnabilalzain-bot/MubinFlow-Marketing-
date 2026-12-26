// The whole order waits when a picture that made work may hold can no
// longer be used: the outward door's one question, on the app's store.
import { describe, expect, it } from "vitest";
import {
  marketingGoingOf, marketingMarkUploads, marketingOrderPicturesRows,
  marketingOrderPicturesShut, marketingAnswerAlarm,
} from "../../../src/marketing";
import { CLIENT, rig } from "./order-pictures-rig";

const AT = "2026-12-06T09:00:00.000Z";
const look = { shows: "shop", own: true, sharp: true, privateData: false,
  face: false, child: false };

/** An order whose one upload was filed and marked. */
async function filed(seen = look) {
  const t = await rig();
  const ref = await t.upload(new Uint8Array([3, 1, 4]));
  const uploads = [{ name: "shop.png", ref, read: true, summary: "shop",
    at: AT, look: seen }];
  const ports = t.r.ports;
  /** The app files the intake: the chat points at its signed file. */
  const sign = async () => {
    await t.wrote("Signed.");
    const c = await ports.store.get(CLIENT, "intake-chat", CLIENT);
    if (!c.ok) throw new Error(c.message);
    await ports.store.replace(CLIENT, "intake-chat",
      { ...c.record, signedRef: "signed-ref", uploads }, c.version);
  };
  const mark = (filed: typeof uploads = []) => marketingMarkUploads(
    { ports }, { client: CLIENT, order: "o1", service: "website", uploads,
      materials: [] }, AT, filed);
  const shut = () => marketingOrderPicturesShut(ports.store, CLIENT,
    "order-unknown");
  const rows = async () => {
    const l = await ports.store.list(CLIENT, "alarm");
    return l.ok ? l.records : [];
  };
  return { t, ports, uploads, sign, mark, shut, rows };
}

/** The manager's answer, through the real door. */
const answer = (x: Awaited<ReturnType<typeof filed>>, subject: string) =>
  marketingAnswerAlarm(x.ports.store, CLIENT, "talk-held", subject, AT,
    "account-manager", { kind: "reason",
      words: "None of them is in it." });

describe("the whole-order hold", () => {
  it("mark yes, then 'remove it' in the app: held, one row, and the "
    + "manager's declared answer lets it go", async () => {
    const x = await filed();
    await x.mark();
    await x.sign();
    expect(await x.shut()).toBeNull();
    await x.t.said("please remove it", "no");
    expect(await x.shut()).toMatch(/shop\.png/);
    expect(await x.shut()).toMatch(/shop\.png/);
    const [row, ...more] = await x.rows();
    expect(more).toEqual([]);
    expect(row!.record.figures).toMatch(/shop\.png.*none of them is in it/);
    expect(await answer(x, row!.record.subject)).toEqual({ ok: true });
    expect(await x.shut()).toBeNull();
  });

  it("a job older than the marks is held", async () => {
    const x = await filed();
    await x.sign();
    expect(await x.shut()).toMatch(/shop\.png/);
  });

  it("a picture that never was usable holds nothing", async () => {
    const x = await filed({ ...look, face: true });
    await x.mark();
    await x.sign();
    expect(await x.shut()).toBeNull();
  });

  it("a mark that changes after a filing holds", async () => {
    const x = await filed();
    await x.mark();
    await x.sign();
    await x.t.said("please remove it", "no");
    const again = await x.mark();
    expect(again[0]!.use).toMatchObject({ allowed: false, was: true });
    expect(await x.shut()).toMatch(/shop\.png/);
  });
});

describe("the row", () => {
  it("is filed when the no arrives, before any door asks", async () => {
    const x = await filed();
    await x.mark();
    await x.sign();
    expect(await x.rows()).toEqual([]);
    await x.t.said("please remove it", "no");
    await marketingOrderPicturesRows(x.ports.store, CLIENT);
    const [row, ...more] = await x.rows();
    expect(more).toEqual([]);
    expect(row!.record.figures).toMatch(/shop\.png/);
  });
});

describe("a door that refuses inside a transaction", () => {
  it("rolls its own row back; the one filed when they said no stays",
    async () => {
      const x = await filed();
      await x.mark();
      await x.sign();
      await x.t.said("please remove it", "no");
      const before = (await x.rows()).length;
      expect(before).toBe(1);
      const refused = await x.ports.store.transaction(CLIENT, async (tx) => {
        const why = await marketingOrderPicturesShut(tx, CLIENT,
          "order-unknown");
        return { ok: false as const, code: "port-failed" as const,
          message: why ?? "" };
      });
      expect(refused.ok).toBe(false);
      expect((await x.rows()).length).toBe(before);
    });
});

describe("the reader's order cases", () => {
  const declare = async (x: Awaited<ReturnType<typeof filed>>) => {
    for (const row of await x.rows()) {
      if (row.record.answer) continue;
      expect(await answer(x, row.record.subject)).toEqual({ ok: true });
    }
  };

  it("B: a no typed in the scene chat holds the order", async () => {
    const x = await filed();
    await x.mark();
    await x.ports.store.create(CLIENT, "job", { client: CLIENT,
      number: "C-0001-J001", n: 1, kind: "website", title: "Order",
      openedBy: { kind: "system", id: "test" }, openedAt: AT } as never);
    await x.ports.store.create(CLIENT, "scene-chat", { client: CLIENT,
      jobNumber: "C-0001-J001", turns: [{ from: "client",
        at: "2026-12-06T12:00:00.000Z",
        text: "Please don't use my photo, stop using it" }] } as never);
    const w = await x.ports.store.list(CLIENT, "scene-chat");
    expect(w.ok && w.records.length, "filed").toBe(1);
    expect(await x.shut()).toMatch(/shop\.png/);
  });

  it("C: a declared answer of one order frees no other", async () => {
    const x = await filed();
    await x.mark();
    const other = await x.t.upload(new Uint8Array([2, 7, 1]));
    await marketingMarkUploads({ ports: x.ports, looker: async () => look },
      { client: CLIENT, order: "o2", service: "logo-identity",
        materials: [], uploads: [{ ...x.uploads[0]!, ref: other }] }, AT);
    await x.t.said("please remove it", "no", "shop.png");
    const shut = (o: string) => marketingOrderPicturesShut(x.ports.store,
      CLIENT, { orders: [o] });
    expect(await shut("o1")).toMatch(/shop\.png/);
    const first = (await x.rows()).length;
    expect(first).toBeGreaterThan(0);
    await declare(x);
    expect(await shut("o1")).toBeNull();
    await x.ports.store.create(CLIENT, "consent-said", { client: CLIENT,
      id: "later", chat: "intake-chat/website", subject: "*", says: "no",
      at: "2027-01-01T00:00:00.000Z" });
    expect(await shut("o2")).toMatch(/shop\.png/);
  });

  it("D: a new no after a declared answer asks again", async () => {
    const x = await filed();
    await x.mark();
    await x.t.said("please remove it", "no");
    expect(await x.shut()).not.toBeNull();
    await declare(x);
    expect(await x.shut()).toBeNull();
    await x.t.said("please remove it", "no");
    expect(await x.shut()).toMatch(/shop\.png/);
  });

  it.each(["intake-chat", "picture-marks", "client-consent", "job",
    "web-material", "picture-look", "consent-said"])(
    "K: %s unreadable, nothing goes", async (name) => {
      const x = await filed();
      const store = { ...x.ports.store, list: (c: string, n: string,
        w?: never) => n === name ? Promise.resolve({ ok: false as const,
        code: "port-failed", message: "down" })
        : x.ports.store.list(c, n as never, w) };
      expect(await marketingOrderPicturesShut(store as never, CLIENT,
        "order-unknown")).toMatch(/cannot be read/);
    });
});

describe("what is going out decides", () => {
  it.each(["charge", "words"] as const)("%s carries no picture",
    async (going) => {
      const x = await filed();
      await x.sign();
      expect(await marketingOrderPicturesShut(x.ports.store, CLIENT,
        "order-unknown", going)).toBeNull();
      expect(await x.shut()).toMatch(/shop\.png/);
    });

  it.each(["Yes, we open at nine.", "نعم، نفتح الساعة ٩"])(
    "a plain reply is words: %s", (text) => {
      expect(marketingGoingOf(text)).toBe("words");
    });

  it.each([{ words: "Here it is: https://example.ae/p" },
    { words: "see demo-bakery/evidence/0123456789abcdef.png" },
    { words: "shop-front.jpg" }, { words: "Here.", media: ["m1"] }])(
    "a reply that carries or links a file is work: %o", (reply) => {
      expect(marketingGoingOf(reply)).toBe("work");
    });
});
