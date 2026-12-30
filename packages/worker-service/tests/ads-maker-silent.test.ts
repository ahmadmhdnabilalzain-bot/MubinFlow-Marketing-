// A creative maker that gives no answer (hung, empty, overloaded, gone)
// is asked at 10 minutes, 1 hour, 6 hours and every 6 hours without end,
// with one row, and the order goes on by itself when it answers. A real
// failure still waits for a person after three tries. Stand-ins only.
import { describe, expect, it } from "vitest";
import { AdsSilent } from "../src/ads-ports";
import { at, C, own, rig } from "./ads-kit";

async function run(back: number, err: () => Error) {
  const r = rig();
  const talk = { calls: 0, down: true };
  const real = r.ports.preview.show;
  r.ports.preview.show = async (...a) => {
    talk.calls++;
    if (talk.down) throw err();
    return real(...a);
  };
  await r.pay();
  r.st.linked = [own("meta"), own("tiktok")];
  const open = async () => {
    const got = await r.e.host.ports.store.list(C, "alarm",
      (x) => !x.closedAt);
    return got.ok ? got.records.map((x) => x.record.subject) : ["unread"];
  };
  for (let h = 0; h <= back * 24; h++) await r.tick(at(h));
  const during = { rows: await open(), calls: talk.calls };
  talk.down = false;
  for (let h = back * 24 + 1; h <= back * 24 + 12; h++) await r.tick(at(h));
  return { during, after: await open(), link: (await r.state()).link };
}

describe("a silent maker", () => {
  it.each([10, 35])("down %i days, goes on by itself", async (days) => {
    const t = await run(days, () => new AdsSilent("no answer"));
    expect(t.during.rows).toEqual(["ads-ask make o1"]);
    // at once, 10 min, 1 h, 6 h, then every 6 h
    expect(t.during.calls).toBeGreaterThan(days * 4 - 2);
    expect(t.during.calls).toBeLessThan(days * 4 + 6);
    expect(t.link).toBeDefined();
    expect(t.after).toEqual([]);
  });

  it("a failure is three tries, one row and a person", async () => {
    const t = await run(10, () => new Error("not the ads asked for"));
    expect(t.during).toEqual({ rows: ["ads-ask make o1"], calls: 3 });
    expect(t.link).toBeUndefined();
  });

  it("fails after a silence: still three tries of its own", async () => {
    let n = 0;
    const t = await run(3, () => n++ < 8 ? new AdsSilent("gone")
      : new Error("not the ads asked for"));
    expect(t.during).toEqual({ rows: ["ads-ask make o1"], calls: 11 });
  });

  it("a row marked settled while silent is raised again", async () => {
    const r = rig();
    r.ports.preview.show = async () => { throw new AdsSilent("gone"); };
    await r.pay();
    r.st.linked = [own("meta"), own("tiktok")];
    for (let h = 0; h <= 24; h++) await r.tick(at(h));
    const got = await r.e.host.ports.store.get(C, "alarm",
      "talk-held/ads-ask make o1");
    if (!got.ok) throw new Error("no row");
    await r.e.host.ports.store.replace(C, "alarm",
      { ...got.record, closedAt: at(24) }, got.version);
    for (let h = 25; h <= 48; h++) await r.tick(at(h));
    const after = await r.e.host.ports.store.get(C, "alarm",
      "talk-held/ads-ask make o1");
    expect(after.ok && !after.record.closedAt).toBe(true);
  });

  it("a call that hangs for good is silence: it goes on", async () => {
    const r = rig();
    const talk = { hang: true };
    const real = r.ports.preview.show;
    r.ports.preview.show = (...a) => talk.hang
      ? new Promise<never>(() => {}) : real(...a);
    await r.pay();
    r.st.linked = [own("meta"), own("tiktok")];
    for (let h = 0; h <= 4; h++) {
      void r.tick(at(h));
      await new Promise((ok) => setTimeout(ok, 20));
    }
    talk.hang = false;
    for (let h = 30; h <= 40; h++) await r.tick(at(h));
    expect((await r.state()).link).toBeDefined();
  });
});
