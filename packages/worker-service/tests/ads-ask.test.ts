// A paid ask of the ads order is made twice at most: then that order
// alone is held, its team told once, until the client's word or a new
// build opens it again.
import { describe, expect, it } from "vitest";
import { TEAM_MATTERS } from "../src/team-matter";
import { at, C, ORDER, own, rig } from "./ads-kit";

async function twoOrders() {
  const r = rig();
  const calls: Record<string, number> = {};
  let word = "";
  r.ports.order.orders = async () => [ORDER, "o2"];
  const show = r.ports.preview.show;
  r.ports.preview.show = async (c, order, plan, keep) => {
    calls[order] = (calls[order] ?? 0) + 1;
    if (order === ORDER) throw new Error("the writer failed");
    return show(c, order, plan, keep);
  };
  r.e.ports.clientAnswered = async () => word;
  await r.pay(); await r.pay(at(0), "o2");
  r.st.linked = [own("meta"), own("tiktok")];
  const ticks = async (from: number, to: number) => {
    let last = await r.tick(at(from));
    for (let h = from + 1; h < to; h += 1) last = await r.tick(at(h));
    return last;
  };
  return { r, calls, ticks, say: (w: string) => { word = w; } };
}

describe("a writer that keeps failing", () => {
  it("is asked twice, then holds that order and no other", async () => {
    const w = await twoOrders();
    const last = await w.ticks(0, 10);
    expect(w.calls[ORDER]).toBe(2);
    expect(w.calls["o2"]).toBe(1);
    expect(last.find((x) => x.job.endsWith(ORDER))!.why)
      .toContain("asked 2 times");
    expect(last.find((x) => x.job.endsWith("o2"))!.state)
      .toBe("waiting-client");
    const matters = await w.r.records.list(TEAM_MATTERS,
      `${C}/${ORDER}/ads-ask/`);
    expect(matters).toHaveLength(1);
  });
  it("is asked again after the client's word", async () => {
    const w = await twoOrders();
    await w.ticks(0, 5);
    w.say("yes");
    await w.ticks(5, 10);
    expect(w.calls[ORDER]).toBe(4);
  });
  it("does not stop another order when its own read fails", async () => {
    const w = await twoOrders();
    const config = w.r.ports.order.config;
    w.r.ports.order.config = async (c, order) => {
      if (order === ORDER) throw new Error("the order is unreadable");
      return config(c, order);
    };
    const ran = await w.r.tick(at(0));
    expect(ran.map((x) => x.job)).toContain("ads-order:o2");
    expect(ran.find((x) => x.job.endsWith(ORDER))!.why)
      .toContain("unreadable");
  });
});
