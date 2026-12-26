// The whole order waits when a picture that made work may hold can no
// longer be used: the outward door's one question, on the app's store.
import { describe, expect, it } from "vitest";
import {
  marketingMarkUploads, marketingOrderPicturesShut,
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
  const sign = async (marked: object[]) => {
    const put = await ports.files.put(CLIENT, { purpose: "evidence",
      extension: "json", bytes: new TextEncoder().encode(
        JSON.stringify({ ...SIGNED, uploads: marked })) });
    if (!put.ok) throw new Error(put.message);
    await t.wrote("Signed.");
    const c = await ports.store.get(CLIENT, "intake-chat", CLIENT);
    if (!c.ok) throw new Error(c.message);
    await ports.store.replace(CLIENT, "intake-chat",
      { ...c.record, signedRef: put.ref }, c.version);
  };
  const mark = (before: typeof uploads = []) => marketingMarkUploads(
    { ports }, { client: CLIENT, uploads, materials: [] }, AT, before);
  const shut = () => marketingOrderPicturesShut(ports, CLIENT,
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
    await x.sign(await x.mark());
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
    await x.sign(x.uploads);
    expect(await x.shut()).toMatch(/shop\.png/);
  });

  it("a picture that never was usable holds nothing", async () => {
    const x = await filed({ ...look, face: true });
    await x.sign(await x.mark());
    expect(await x.shut()).toBeNull();
  });

  it("a mark that changes after a filing holds", async () => {
    const x = await filed();
    const first = await x.mark();
    await x.t.said("please remove it");
    await x.sign(await x.mark(first as never));
    expect(await x.shut()).toMatch(/shop\.png/);
  });
});

const SIGNED = {
  artifact: "client-brief", service: "website", scenario: "new",
  client: CLIENT, order: "o1", version: 2, signedBy: "client-onboarding",
  signedAt: AT, clientConfirmedAt: AT, floor: {}, benchmarks: [],
  assetsMissing: { copy: false, photos: false,
    logo: false }, deliverables: { list: ["1 page"],
    sha256: "0".repeat(64), confirmedAt: AT,
    confirmedSha256: "0".repeat(64) },
  uploads: [], brandSource: { kind: "none" }, brief: {},
  websiteStudy: null, sector: "food-drink", sectorWords: "bakery",
  review: { enough: true, gaps: [], later: [], by: "account-manager",
    briefVersion: 1, scenario: "new", at: AT },
  transcript: { turns: 1, sha256: "0".repeat(64) } };
