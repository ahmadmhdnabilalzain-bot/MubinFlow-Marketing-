// An ad the client asked to have changed, not written after three tries:
// one open team row, the client told once, and the row marked done buys
// one more try that goes on by itself. Stand-ins only.
import { describe, expect, it } from "vitest";
import { AdsSilent } from "../src/ads-ports";
import { at, own, rig } from "./ads-kit";

describe("a change that cannot be written", () => {
  it("has a row a person answers, and goes on from it", async () => {
    const r = rig();
    const net = { down: true, calls: 0 };
    r.ports.preview.rewrite = async (_c, _o, old) => {
      net.calls++;
      if (net.down) throw new Error("no answer");
      return { ...old, text: { en: "Warm bread", ar: old.text.ar } };
    };
    await r.pay();
    r.st.linked = [own("meta"), own("tiktok")];
    await r.tick(at(0));
    r.act({ kind: "revise", creative: "cr-meta", note: "warmer", at: at(1) });
    for (let h = 1; h <= 10 * 24; h += 6) await r.tick(at(h));
    const rows = async () => (await r.records.list<{ at: string;
      status: string }>("senior-queue")).filter((x) =>
      x.key.endsWith("/end") && x.value.status === "open");
    expect(net.calls).toBe(3);
    expect(await rows()).toHaveLength(1);
    expect((await r.records.list<{ status: string }>("senior-queue"))
      .filter((x) => x.key.includes("ads-rewrite")
        && x.value.status === "open")).toHaveLength(1);
    const told = (await r.msgs()).filter((m) =>
      m.en.includes("could not finish"));
    expect(told).toHaveLength(1);
    const [row] = await rows();
    net.down = false;
    await r.records.put("senior-queue-work", row!.key,
      { of: row!.value.at, done: { at: at(11 * 24) }, log: [] });
    await r.tick(at(11 * 24));
    expect(net.calls).toBe(4);
    expect((await r.state()).creatives["cr-meta"]!.creative.text.en)
      .toBe("Warm bread");
    expect(await rows()).toEqual([]);
  });

  it("a silent writer costs no try: one row, asked on, and it goes on by "
    + "itself", async () => {
    const r = rig();
    const net = { back: 10 * 24, hour: 0, calls: 0 };
    r.ports.preview.rewrite = async (_c, _o, old) => {
      net.calls++;
      if (net.hour < net.back) throw new AdsSilent("no answer came.");
      return { ...old, text: { en: "Warm bread", ar: old.text.ar } };
    };
    await r.pay();
    r.st.linked = [own("meta"), own("tiktok")];
    await r.tick(at(0));
    r.act({ kind: "revise", creative: "cr-meta", note: "warmer", at: at(1) });
    const open = async () => (await r.records.list<{ status: string;
      reasons: string[] }>("senior-queue")).filter((x) =>
      x.key.includes("ads-rewrite") && x.value.status === "open");
    let most = 0;
    for (let h = 1; h < net.back; h += 1) {
      net.hour = h;
      await r.tick(at(h));
      most = Math.max(most, (await open()).length);
    }
    expect(most).toBe(1);
    const [row] = await open();
    expect(row!.value.reasons[0]).toContain("It is asked again by itself");
    // ten minutes, an hour, then every six hours: never given up
    expect(net.calls).toBeGreaterThan(30);
    expect((await r.msgs()).filter((m) =>
      m.en.includes("could not finish"))).toHaveLength(1);
    for (let h = net.back; h < net.back + 12; h += 1) {
      net.hour = h;
      await r.tick(at(h));
    }
    expect((await r.state()).creatives["cr-meta"]!.creative.text.en)
      .toBe("Warm bread");
    expect(await open()).toEqual([]);
  });
});
