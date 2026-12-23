import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildGate, HELD } from "../src/server/build-gate";
import { approveFinal } from "../src/server/job-delivery";

// LEDGER 4qh: the client's approve button is held by the flow's own
// build-match decision; the client gets no reason, our team does.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "build-gate-"));
const log = vi.spyOn(console, "error").mockImplementation(() => {});
afterAll(() => { delete process.env["MARKETING_ORDERS_DIR"]; });
beforeEach(() => { process.env["MARKETING_ORDERS_DIR"] = dir;
  log.mockClear(); fs.rmSync(path.join(dir, "c-1"),
    { recursive: true, force: true }); });

const put = (order: object) => {
  fs.mkdirSync(path.join(dir, "c-1"), { recursive: true });
  fs.writeFileSync(path.join(dir, "c-1", "order.json"),
    JSON.stringify(order));
};
type K = Parameters<typeof buildGate>[0];
const kit = (artifacts: string[], jobKind = "website") => ({ ports: {
  store: { get: async () => ({ ok: true, record: { kind: jobKind } }),
  list: async (_c: string, _t: string, keep: (x: object) => boolean) => ({
    ok: true, records: artifacts.map((artifact) => ({ jobNumber: "J-1",
      envelope: { artifact, version: 1 } })).filter(keep)
      .map((record) => ({ record })) }) } } }) as unknown as K;

describe("the approve button holds an unmatched build (4qh)", () => {
  it("holds a picked card nobody compared", async () => {
    put({ ownerPick: { card: { id: "card-1", picture: "sha256:0",
      pictureFile: "none.png" } } });
    expect(await buildGate(kit([]), "c-1", "J-1", 1)).toBe(HELD);
    expect(String(log.mock.calls[0]?.[0])).toMatch(/was not compared/);
    expect(HELD.message).not.toMatch(/picture|build-match/);
  });
  it("holds a job with concept documents and no order record",
    async () => {
      expect(await buildGate(kit(["website-concept"]), "c-1", "J-1", 1))
        .toBe(HELD);
    });
  it("lets an order type without pictures through", async () => {
    expect(await buildGate(kit(["website-build"], "social"), "c-1",
      "J-1", 1)).toBeNull();
  });
  it("holds a website with no order file and no concept document",
    async () => {
      expect(await buildGate(kit(["website-build"]), "c-1", "J-1", 1))
        .toBe(HELD);
      delete process.env["MARKETING_ORDERS_DIR"];
      expect(await buildGate(kit([]), "c-1", "J-1", 1)).toBe(HELD);
    });
  it("is called by approveFinal before any approval", async () => {
    put({ conceptPath: "cards" });
    const k = kit(["website-build"]);
    const r = await approveFinal(k, {} as never, "c-1", "J-1");
    expect(r).toBe(HELD);
  });
});

describe("the app's own copy of the build (4qh, review)", () => {
  it("is held when it differs from the compared build", async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "builds-"));
    fs.mkdirSync(path.join(root, "j-1"));
    fs.writeFileSync(path.join(root, "j-1", "index.html"), "other");
    process.env["MARKETING_BUILDS_DIR"] = root;
    const picture = path.join(root, "approved.png");
    fs.writeFileSync(picture, "approved");
    put({ ownerPick: { card: { id: "card-1", picture: "sha256:0",
      pictureFile: picture } }, buildMatch: [{ version: 1,
      build: { sha256: "sha256:compared" } }] });
    expect(await buildGate(kit([]), "c-1", "J-1", 1)).toBe(HELD);
    delete process.env["MARKETING_BUILDS_DIR"];
    expect(String(log.mock.calls[0]?.[0])).toMatch(/delivered copy/);
  });
});
