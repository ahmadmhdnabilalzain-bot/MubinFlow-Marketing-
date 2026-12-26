// The whole order waits when a picture that made work may hold can no
// longer be used: the outward door's one question, on the app's store.
import { describe, expect, it } from "vitest";
import {
  marketingGoingOf, marketingMarkUploads, marketingOrderPicturesRows,
  marketingOrderPicturesShut,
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

describe("the whole-order hold", () => {
  it("mark yes, then 'remove it' in the app: held, one row, and the "
    + "manager's declared answer lets it go", async () => {
    const x = await filed();
    await x.mark();
    await x.sign();
    expect(await x.shut()).toBeNull();
    await x.t.said("please remove it");
    expect(await x.shut()).toMatch(/shop\.png/);
    expect(await x.shut()).toMatch(/shop\.png/);
    const [row, ...more] = await x.rows();
    expect(more).toEqual([]);
    expect(row!.record.figures).toMatch(/shop\.png.*none of them is in it/);
    await x.ports.store.replace(CLIENT, "alarm", { ...row!.record,
      answer: { by: "account-manager", at: AT, kind: "reason",
        words: "None of them is in it." } }, row!.version);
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
    await x.t.said("please remove it");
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
    await x.t.said("please remove it");
    await marketingOrderPicturesRows(x.ports.store, CLIENT);
    const [row, ...more] = await x.rows();
    expect(more).toEqual([]);
    expect(row!.record.figures).toMatch(/shop\.png/);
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
      expect(marketingGoingOf({ op: "reply", words: text })).toBe("words");
    });

  it.each([{ words: "Here it is: https://example.ae/p" },
    { words: "see demo-bakery/evidence/0123456789abcdef.png" },
    { words: "shop-front.jpg" }, { words: "Here.", media: ["m1"] }])(
    "a reply that carries or links a file is work: %o", (reply) => {
      expect(marketingGoingOf(reply)).toBe("work");
    });
});
