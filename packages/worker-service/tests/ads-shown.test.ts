// A yes covers only what the page showed, and a campaign is started only
// with the very bytes that were approved.
import { describe, expect, it } from "vitest";
import { at, own, rig, START } from "./ads-kit";
import { adShown, moneyShown } from "../src/ads-mark";

const starts = (r: ReturnType<typeof rig>) =>
  r.log.filter((l) => l.startsWith("start:"));
const stale = async (r: ReturnType<typeof rig>) =>
  (await r.records.list<{ reasons: string[] }>("senior-queue"))
    .map((x) => String(x.value.reasons))
    .filter((x) => x.includes("Remove it in the ad account"));
async function shown(o: Parameters<typeof rig>[0] = {}, other = "") {
  const r = rig(o);
  r.st.bytes = "a";
  r.st.other = other || undefined;
  await r.pay();
  r.st.linked = [own("meta"), own("tiktok")];
  await r.tick(START);
  return r;
}
async function approved(r: ReturnType<typeof rig>, hour: number) {
  await r.yes("cr-meta");
  await r.yes("cr-tiktok");
  await r.tick(at(hour));
}

describe("a yes given on the page", () => {
  it("never lands on bytes that came after it", async () => {
    const r = await shown();
    await r.yes("cr-meta");
    r.st.bytes = "b";
    await r.tick(at(1));
    const s = await r.state();
    expect(s.creatives["cr-meta"]).toMatchObject({ status: "shown",
      moved: true, print: "b" });
    expect(r.st.sent).toEqual([]);
  });

  it("is refused for money once an ad's bytes moved", async () => {
    const r = await shown({ writes: ["meta"] });
    await approved(r, 1);
    const s = await r.state();
    const old = moneyShown(Object.values(s.creatives))!;
    r.st.bytes = "b";
    await r.tick(at(2));
    await r.yes("cr-meta");
    await r.tick(at(3));
    r.act({ kind: "approve-money", plan: s.plan!.id, at: at(4),
      totalAed: s.plan!.totalAed, shown: old });
    await r.tick(at(4));
    expect((await r.state()).money).toBeUndefined();
    expect(starts(r)).toEqual([]);
    expect(adShown((await r.state()).creatives["cr-meta"]!)).toContain(".b");
  });
});

describe("a campaign built with other bytes", () => {
  async function swapped() {
    const r = await shown();
    await approved(r, 1);
    expect((await r.state()).built.meta).toMatchObject({ print: "a" });
    r.st.bytes = "b";
    await r.tick(at(2));
    await r.yes("cr-meta");
    await r.tick(at(3));
    return r;
  }

  it("goes, is named once, and is built anew once", async () => {
    const r = await swapped();
    await r.tick(at(4));
    const s = await r.state();
    expect(s.built.meta).toMatchObject({ campaignId: "meta-c1-r1",
      print: "b" });
    expect(await stale(r)).toHaveLength(1);
    expect((await stale(r))[0]).toContain("meta-c1 ");
    expect(r.log.filter((l) => l === "build:meta")).toHaveLength(2);
    await r.yesMoney(at(5));
    await r.tick(at(5));
    expect(starts(r)).toContain("start:meta");
  });

  it("file put back after the upload: built anew again", async () => {
    const r = await swapped();
    r.st.bytes = "a";
    await r.tick(at(4));
    await r.yes("cr-meta");
    await r.tick(at(5));
    expect((await r.state()).built.meta).toMatchObject({
      campaignId: "meta-c1-r2", print: "a" });
    expect(await stale(r)).toHaveLength(2);
    expect(starts(r)).toEqual([]);
  });

  it("two platforms: only the one with other bytes goes", async () => {
    const r = await shown({}, "x");
    await approved(r, 1);
    r.st.other = "y";
    await r.tick(at(2));
    await r.yes("cr-tiktok");
    await r.tick(at(3));
    const s = await r.state();
    expect(s.built.meta).toMatchObject({ campaignId: "meta-c1",
      print: "a" });
    expect(s.built.tiktok).toMatchObject({ campaignId: "tiktok-c1-r1",
      print: "y" });
    expect(await stale(r)).toHaveLength(1);
  });

  it("killed between build and record: the stray is named", async () => {
    const r = await shown({ writes: ["meta"] });
    r.st.crash = true;
    await r.yes("cr-meta");
    await r.yes("cr-tiktok");
    await r.tick(at(1));
    r.st.bytes = "b";
    await r.tick(at(2));
    await r.yes("cr-meta");
    await r.tick(at(3));
    expect((await r.state()).built.meta).toMatchObject({
      campaignId: "meta-c1-r1", print: "b" });
    expect(await stale(r)).toHaveLength(1);
    expect(starts(r)).toEqual([]);
  });
});

describe("the row of a retired campaign", () => {
  it.each([["paused", false, "It is paused at the platform"],
    ["running", true, "It is still RUNNING: its pause is asked for"]])(
    "says it is %s", async (_n, stuck, said) => {
      const r = await shown({ writes: ["meta"] });
      await approved(r, 1);
      let seen: "live" | "paused" = "live";
      r.ports.run.status = async () => seen;
      r.ports.run.pause = async () => { if (!stuck) seen = "paused"; };
      r.st.bytes = "b";
      await r.tick(at(2));
      await r.yes("cr-meta");
      await r.tick(at(3));
      expect((await stale(r))[0]).toContain(said);
      if (!stuck) return;
      seen = "paused";
      await r.tick(at(4));
      expect((await stale(r))[0]).toContain("It is paused at the platform");
    });
});

describe("a money yes the changed bytes overtook", () => {
  const asks = async (r: ReturnType<typeof rig>) =>
    (await r.records.list("client-message"))
      .filter((x) => String((x.value as { key?: string }).key)
        .includes("/money/")).length;
  const rows = async (r: ReturnType<typeof rig>) =>
    (await r.records.list<{ reasons: string[] }>("senior-queue"))
      .filter((x) => String(x.value.reasons).includes("yes to the money"));

  it.each([["queued", false], ["already taken", true]])(
    "%s: one row, and the money is asked once more", async (_n, taken) => {
      const r = await shown();
      await approved(r, 1);
      expect(await asks(r)).toBe(1);
      r.st.pay = !taken;
      await r.yesMoney(at(2));
      if (taken) await r.tick(at(2));
      r.st.bytes = "b";
      await r.tick(at(3));
      await r.tick(at(4));
      expect((await r.state()).money).toBeUndefined();
      expect(await rows(r)).toHaveLength(1);
      expect(await asks(r)).toBe(1);
      r.st.pay = true;
      await r.yes("cr-meta");
      await r.tick(at(5));
      await r.tick(at(6));
      expect(await asks(r)).toBe(2);
      expect(await rows(r)).toHaveLength(1);
      expect(starts(r)).toEqual([]);
      await r.yesMoney(at(7));
      await r.tick(at(7));
      expect(starts(r)).toContain("start:meta");
    });
});
