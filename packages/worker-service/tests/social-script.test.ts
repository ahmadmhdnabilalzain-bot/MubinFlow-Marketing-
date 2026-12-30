// The script step (LEDGER 4xa): the plan at payment, a script for
// every video, 2 UAE working days to answer, silence approves, an
// edited script is re-checked, and a video is made only from its
// approved script. One planted fault each.
import { describe, expect, it } from "vitest";
import { floorOf, formOf, gulfDay, planMonth } from "../src/social-calendar";
import {
  afterWorkingDays, scriptWindow,
} from "../src/social-script";
import { MIX1, MIX2, monthRig, planPieces, T0 } from "./social-month-kit";

const VIDEOS = ["p7", "p8", "p9", "p10", "p11", "p12"];
const rig = (o: Partial<Parameters<typeof monthRig>[0]> = {}) =>
  monthRig({ mix: MIX1, firstDay: "2026-12-28", plan: true, ...o });

describe("the plan at payment", () => {
  it("makes the plan at once; statics and carousels whole, videos as "
    + "scripts only", async () => {
    const r = rig();
    await r.tick();
    const st = (await r.state())!;
    expect(r.calls.plan).toBe(1);
    expect(r.calls.make).toBe(0);
    expect(st.pieces).toHaveLength(12);
    const flat = st.pieces.filter((p) => !VIDEOS.includes(p.id));
    expect(flat.every((p) => p.check === "passed" && !p.scripting))
      .toBe(true);
    for (const id of VIDEOS) {
      const p = st.pieces.find((x) => x.id === id)!;
      expect(p.check).toBe("script");
      expect(p.scripting!.status).toBe("open");
      expect(p.scripting!.text.en).toBe(`Script ${id}`);
      expect(p.publishAt && p.time && p.hook && p.hashtags).toBeTruthy();
      expect(p.files).toEqual([]);
    }
    expect(r.calls.video).toEqual([]);
  });
  it("tells the client in plain words when the window opens", async () => {
    const r = rig();
    await r.tick();
    const m = (await r.msgs()).find((x) => x.key.endsWith("scripts/open"))!;
    expect(m.en).toMatch(/6 video scripts wait for you/);
    expect(m.en).toMatch(/Wednesday 23 Dec at 12:00/);
    expect(m.en).toMatch(/No video is made before its script is approved/);
    expect(m.en).not.toMatch(/72/);
  });
});

describe("no video before its script is approved", () => {
  it("planted: nothing is made while every script is open", async () => {
    const r = rig();
    await r.tick();
    r.hours(30); await r.tick();
    r.hours(17); await r.tick(); // 47 hours in, one before the deadline
    expect(r.calls.video).toEqual([]);
    expect((await r.state())!.pieces.filter((p) => p.film)
      .map((p) => p.id)).toEqual([]);
  });
  it("a script the client approves is made, and only that one", async () => {
    const r = rig();
    await r.tick();
    r.acts.push({ id: "a1", piece: "p9", kind: "script-approve", at: "" });
    r.hours(2); await r.tick();
    expect(r.calls.video).toEqual(["p9"]);
    expect(r.calls.videoScripts["p9"]).toBe("Script p9");
    expect((await r.keys())).toContain("p9/script-approved");
    r.hours(2); await r.tick();
    expect(r.calls.video).toEqual(["p9"]); // never made twice
  });
});

describe("silence approves at 2 working days", () => {
  it("auto-approves at the deadline and says so", async () => {
    const r = rig();
    await r.tick();
    r.acts.push({ id: "a1", piece: "p9", kind: "script-approve", at: "" });
    r.hours(47); await r.tick();
    expect(await r.keys()).not.toContain("scripts/closed");
    r.hours(1); await r.tick(); // Wed 23 Dec 12:00 Gulf
    expect(r.calls.video.sort()).toEqual([...VIDEOS].sort());
    const st = (await r.state())!;
    expect(st.pieces.find((p) => p.id === "p10")!.scripting!.by)
      .toBe("silence");
    expect(st.pieces.find((p) => p.id === "p9")!.scripting!.by)
      .toBe("client");
    const m = (await r.msgs()).find((x) => x.key.endsWith("scripts/closed"))!;
    expect(m.en).toMatch(/5 scripts with no answer were approved as written/);
  });
  it("the window skips the weekend: paid Thursday closes Tuesday",
    () => {
      // Thu 24 Dec 10:00 Gulf + 2 working days: Fri, Mon -> Mon 28 Dec
      expect(afterWorkingDays("2026-12-24T06:00:00Z", 2))
        .toBe("2026-12-28T06:00:00.000Z");
      // Fri 25 Dec 10:00: Mon, Tue -> Tue 29 Dec
      expect(afterWorkingDays("2026-12-25T06:00:00Z", 2))
        .toBe("2026-12-29T06:00:00.000Z");
    });
  it("the window skips a UAE public holiday", () => {
    // Wed 30 Dec 10:00: Thu 31 Dec, [Fri 1 Jan holiday] Mon 4 Jan
    expect(afterWorkingDays("2026-12-30T06:00:00Z", 2))
      .toBe("2027-01-04T06:00:00.000Z");
  });
});

describe("an edited script is re-checked before it is approved", () => {
  const bad = (t: string) => /price/i.test(t) ? ["it names a price"] : [];
  it("planted: an edit that fails the checks is returned, not used",
    async () => {
      const r = rig({ badScript: bad });
      await r.tick();
      r.acts.push({ id: "e1", piece: "p10", kind: "script-edit",
        text: "A price of 5 dirhams" , at: "" });
      r.hours(1); await r.tick();
      const p = (await r.state())!.pieces.find((x) => x.id === "p10")!;
      expect(p.scripting!.status).toBe("open");
      expect(p.scripting!.text.en).toBe("Script p10");
      expect(p.scripting!.returned).toEqual(["it names a price"]);
      expect(r.calls.video).not.toContain("p10");
      const m = (await r.msgs()).find((x) =>
        x.key.endsWith("p10/script-returned/e1"))!;
      expect(m.en).toMatch(/did not pass our checks/);
      expect(m.en).toMatch(/it names a price/);
      // left alone, the original script is what is made
      r.hours(24); await r.tick(); // the reminder
      r.hours(23); await r.tick();
      expect(r.calls.videoScripts["p10"]).toBe("Script p10");
      expect(r.calls.prompts.join(" ")).not.toMatch(/price/i);
    });
  it("planted: a reason that names a rule never reaches the client",
    async () => {
      const r = rig({ badScript: () => ["owner rule 4sv refused it"] });
      await r.tick();
      r.acts.push({ id: "e1", piece: "p9", kind: "script-edit",
        text: "Anything", at: "" });
      r.hours(1); await r.tick();
      const p = (await r.state())!.pieces.find((x) => x.id === "p9")!;
      expect(p.scripting!.returned!.join(" ")).not.toMatch(/4sv|rule/);
      const m = (await r.msgs()).find((x) =>
        x.key.endsWith("p9/script-returned/e1"))!;
      expect(m.en).toMatch(/did not pass our checks on wording/);
    });
  it("an edit that passes is approved and the video is made from it",
    async () => {
      const r = rig({ badScript: bad });
      await r.tick();
      r.acts.push({ id: "e1", piece: "p11", kind: "script-edit",
        text: "Warm bread at dawn", at: "" });
      r.hours(1); await r.tick();
      expect(r.calls.checked).toEqual(["p11:Warm bread at dawn"]);
      expect(r.calls.videoScripts["p11"]).toBe("Warm bread at dawn");
      const p = (await r.state())!.pieces.find((x) => x.id === "p11")!;
      expect(p.scripting).toMatchObject({ status: "approved",
        by: "edited", edits: 1 });
    });
  it("planted: with no checks to run, a client edit is not used",
    async () => {
      const r = rig();
      delete r.ports.checkScript;
      await r.tick();
      r.acts.push({ id: "e1", piece: "p12", kind: "script-edit",
        text: "Anything", at: "" });
      r.hours(1); await r.tick();
      const p = (await r.state())!.pieces.find((x) => x.id === "p12")!;
      expect(p.scripting!.status).toBe("open");
      expect(r.calls.video).toEqual([]);
    });
  it("an answer after the script is approved is not used, and said",
    async () => {
      const r = rig();
      await r.tick();
      r.acts.push({ id: "a1", piece: "p9", kind: "script-approve", at: "" });
      r.hours(1); await r.tick();
      r.acts.push({ id: "e2", piece: "p9", kind: "script-edit",
        text: "Too late", at: "" });
      r.hours(1); await r.tick();
      expect(r.calls.videoScripts["p9"]).toBe("Script p9");
      expect(await r.keys()).toContain("p9/script-settled/e2");
    });
});

describe("the calendar keeps videos after their deadline", () => {
  it("the video-from day is the deadline, its making, then a working "
    + "day of review", () => {
    // opened Mon 21 Dec 12:00: deadline Wed 23, made Thu 24, review Fri 25
    const w = scriptWindow("2026-12-21T08:00:00.000Z");
    expect(w.deadline).toBe("2026-12-23T08:00:00.000Z");
    expect(w.videoFrom).toBe("2026-12-25");
    // opened Thu 24 Dec: deadline Mon 28, made Tue 29, review Wed 30
    expect(scriptWindow("2026-12-24T08:00:00.000Z").videoFrom)
      .toBe("2026-12-30");
  });
  it("planted: no video falls before it; statics and carousels fill "
    + "the first days", () => {
    const set = planPieces(MIX1);
    const floor = floorOf("2026-12-21T08:00:00.000Z");
    const from = "2027-01-04";
    const slots = planMonth(set, "2026-12-28", floor, undefined, from);
    set.forEach((p, i) => {
      if (["motion", "cinematic"].includes(formOf(p))) {
        expect(slots[i]!.day >= from).toBe(true);
      }
    });
    const early = set.filter((_p, i) => slots[i]!.day < from);
    expect(early.length).toBeGreaterThan(0);
    expect(early.every((p) => formOf(p) === "static"
      || formOf(p) === "carousel")).toBe(true);
    const days = slots.map((s) => s.day).sort();
    const plain = planMonth(set, "2026-12-28", floor);
    expect(days).toEqual(plain.map((s) => s.day).sort());
  });
  it("in an order, every video is placed on or after its video-from "
    + "day and no earlier than the first day", async () => {
    const r = rig({ mix: MIX2 });
    r.facts.count = 30;
    await r.tick();
    const st = (await r.state())!;
    for (const p of st.pieces.filter((x) => x.scripting)) {
      expect(p.day >= st.scripts!.videoFrom).toBe(true);
      expect(p.day >= "2026-12-28").toBe(true);
      expect(gulfDay(p.publishAt!)).toBe(p.day);
    }
  });
});

describe("the month is still shown for review, as today", () => {
  it("shown whole once every video has passed", async () => {
    const r = rig();
    await r.tick();
    r.hours(25); await r.tick(); // the reminder
    r.hours(23); await r.tick(); // silence approves; videos made
    const st = (await r.state())!;
    expect(st.pieces.every((p) => p.status === "waiting")).toBe(true);
    const mail = (await r.msgs()).filter((x) => x.kind === "preview");
    expect(mail).toHaveLength(1);
    expect(mail[0]!.link).toBe("/client/month/o1");
    expect(new Set(st.pieces.map((p) => p.shownAt)).size).toBe(1);
  });
});

describe("the 18-hour alert still holds for statics and carousels",
  () => {
    const late = (p: { id: string }) => p.id === "p1" ? ["not ready"] : [];
    it("alerts at 18 hours when a static is not made", async () => {
      const r = rig({ held: late });
      await r.tick(); r.hours(17); await r.tick();
      expect(await r.rec.get("senior-queue", "demo-bakery/o1/month/late"))
        .toBeUndefined();
      r.hours(2); await r.tick();
      const q = await r.rec.get<{ reasons: string[] }>("senior-queue",
        "demo-bakery/o1/month/late");
      expect(q!.reasons[0]).toMatch(/1 of 6 pieces are not made/);
    });
    it("videos waiting on scripts raise no alert", async () => {
      const r = rig();
      await r.tick(); r.hours(20); await r.tick();
      expect(await r.rec.get("senior-queue", "demo-bakery/o1/month/late"))
        .toBeUndefined();
    });
    it("the deadline is 24 hours after payment", async () => {
      const r = rig();
      await r.tick();
      const m = (await r.state())!.making!;
      expect(Date.parse(m.deadline) - T0).toBe(24 * 3_600_000);
    });
  });

describe("a video stuck after approval alerts the owner at 18 hours", () => {
  const stuck = (p: { id: string }) => p.id === "p9" ? ["not ready"] : [];
  it("same queue as the statics; once; not for a video that passed",
    async () => {
      const r = rig({ held: stuck });
      await r.tick();
      r.acts.push({ id: "a1", piece: "p9", kind: "script-approve",
        at: "" });
      r.acts.push({ id: "a2", piece: "p10", kind: "script-approve",
        at: "" });
      r.hours(1); await r.tick();
      r.hours(17); await r.tick();
      const key = "demo-bakery/o1/p9/video-late";
      expect(await r.rec.get("senior-queue", key)).toBeUndefined();
      r.hours(2); await r.tick();
      const q = await r.rec.get<{ kind: string; seat: string;
        reasons: string[] }>("senior-queue", key);
      expect(q).toMatchObject({ kind: "video-late",
        seat: "account-manager" });
      expect(q!.reasons[0]).toMatch(/18 hours after its script/);
      expect(await r.rec.get("senior-queue",
        "demo-bakery/o1/p10/video-late")).toBeUndefined();
    });
});

describe("a live order never reaches makeSet or a video early", () => {
  it("planted: makeSet throws; the plan door is used; no video before "
    + "approval", async () => {
    const r = rig();
    r.ports.makeSet = async () => { throw new Error("makeSet reached"); };
    await r.tick();
    r.hours(30); await r.tick();
    expect(r.calls.plan).toBe(1);
    expect(r.calls.make).toBe(0);
    expect(r.calls.video).toEqual([]);
    expect((await r.state())!.made).toBe(true);
  });
});
