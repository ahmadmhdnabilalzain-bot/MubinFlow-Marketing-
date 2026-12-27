// A closed order's last figures that cannot be read are never written as
// read: tried on a slow clock, and after 7 days the client is told which
// platform's are missing, once, with one team row. Stand-ins only.
import { describe, expect, it } from "vitest";
import { adsCloseJobs, CLOSED } from "../src/ads-close";
import { at, C, ORDER, own, rig } from "./ads-kit";

const DAY = 24;

async function closed() {
  const r = rig();
  await r.pay();
  r.st.linked = [own("meta"), own("tiktok")];
  await r.tick(at(0));
  for (const id of Object.keys((await r.state()).creatives)) await r.yes(id);
  await r.tick(at(1));
  await r.yesMoney(at(2));
  await r.tick(at(2));
  expect((await r.state()).step).toBe("running");
  const net = { down: true, reads: 0 };
  const spend = r.ports.run.spend;
  r.ports.run.spend = async (...a) => {
    if (a[2] === "meta") {
      net.reads++;
      if (net.down) throw new Error("down");
    }
    return spend(...a);
  };
  await r.records.put("ads-order-config", `${C}/${ORDER}`, { paid: true,
    paidAt: at(0), closed: true });
  const run = async (from: number, to: number) => {
    for (let h = from; h <= to; h += 6) {
      await adsCloseJobs(r.e, r.ports, C, at(h));
    }
  };
  const done = () => r.records.get<{ read?: string[] }>(CLOSED,
    `${C}/${ORDER}`);
  const told = async () => (await r.msgs()).filter((m) =>
    m.en.includes("could not be read"));
  const team = async () => (await r.records.list<{ status: string }>(
    "senior-queue")).filter((x) => x.key.includes("unread")
    && x.value.status === "open");
  return { r, net, run, done, told, team };
}

describe("a closed order's figures that cannot be read", () => {
  it("are never written as read, and told after 7 days", async () => {
    const t = await closed();
    await t.run(DAY * 3, DAY * 4);
    // one open row by the third miss, and no word to the client
    expect(await t.team()).toHaveLength(1);
    expect(await t.told()).toEqual([]);
    await t.run(DAY * 4, DAY * 9);
    expect((await t.done())!.read).not.toContain("meta");
    expect(await t.told()).toEqual([]);
    expect(t.net.reads).toBeLessThan(20);
    await t.run(DAY * 9, DAY * 30);
    expect((await t.done())!.read).not.toContain("meta");
    expect(await t.told()).toHaveLength(1);
    expect((await t.told())[0]!.en).toContain("Facebook and Instagram");
    expect(await t.team()).toHaveLength(1);
  });

  it("read later, they are read and the row closes", async () => {
    const t = await closed();
    await t.run(DAY * 3, DAY * 12);
    t.net.down = false;
    await t.run(DAY * 12, DAY * 15);
    expect((await t.done())!.read).toContain("meta");
    expect(await t.team()).toEqual([]);
  });
});
