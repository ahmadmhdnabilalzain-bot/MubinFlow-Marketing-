// The signed order an agent reads names no picture the client-material door
// refuses. The signed-record lookup is the one stand-in: the store, the
// files and the door's rule are the real ones.
import { describe, expect, it, vi } from "vitest";
import { ask, t9Rig } from "./t9-kit";

const signed = vi.hoisted(() => ({ now: null as unknown }));
vi.mock("../../../src/marketing/services/intake-signed", async (real) => ({
  ...await real<object>(),
  marketingSignedFor: async () => signed.now,
}));

const C = "demo-bakery";
const AT = "2026-12-06T09:00:00.000Z";
const look = { shows: "shop", own: true, sharp: true, privateData: false,
  face: false, child: false };

describe("intake_read, the signed part", () => {
  it("keeps the clean picture and the paper, not the face", async () => {
    const r = await t9Rig();
    const up = async (n: number, name: string, seen?: typeof look) => {
      const f = await r.ports.files.put(C, { purpose: "logo",
        bytes: new Uint8Array([n, n, n]), extension: name.split(".")[1]! });
      if (!f.ok) throw new Error(f.message);
      return { name, ref: f.ref, read: true, summary: name, at: AT,
        ...(seen ? { look: seen } : {}) };
    };
    signed.now = { service: "website", order: "o1", floor: {},
      sector: "food", uploads: [await up(1, "shop.png", look),
        await up(2, "girl.png", { ...look, face: true }),
        await up(3, "unseen.jpg"), await up(4, "menu.pdf")] };
    const { host, task } = await r.run("account-manager", "client-brief",
      null);
    Object.assign(task, { jobNumber: "J-1" });
    const a = ask(await host.call("intake_read", { part: "signed" }));
    expect(a.ok, a.message).toBe(true);
    expect(a.output.signed.uploads.map((u: { name: string }) => u.name))
      .toEqual(["shop.png", "menu.pdf"]);
  });
});
