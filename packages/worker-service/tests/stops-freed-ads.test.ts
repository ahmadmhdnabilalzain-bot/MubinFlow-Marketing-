// The two ads rests that do not come back by themselves (the click cap
// asked twice, the catalogue refused three times) each have one open row;
// marking it done buys one more try.
import { describe, expect, it, vi } from "vitest";
import { finishItem, listQueue } from "../../host-prod/src/team-queue";
import { FORM, own, rig, at } from "./ads-kit";
import { approvedOrder, FEED, world } from "./commerce-kit";

const who = { id: "p1", name: "A person" };
type Records = ReturnType<typeof rig>["records"];
const rows = async (records: Records, job: string) =>
  (await listQueue(records)).filter((i) => i.state === "open"
    && i.id.includes(`/triage/${job}`));
const done = async (records: Records, job: string, when: string) => {
  const [item] = await rows(records, job);
  await finishItem(records, item!.id, who, "Seen to.", when);
};

const form = { ...FORM, goal: "visits" as const,
  emirates: [...FORM.emirates], platforms: [
    { platform: "youtube" as const, adAccount: null }],
  adBudget: { monthlyAed: 6000, paidTo: "platforms" as const } };

describe("a click cap asked twice and never given", () => {
  it("has one row; done asks once more, then a new row", async () => {
    const r = rig({ form: structuredClone(form), writes: ["youtube"] });
    r.st.linked = [own("youtube")];
    // an answer that cannot be used: a seat that gives none is asked on
    // the clock instead, and uses no try (ads-bid-silent.test.ts)
    const asked = vi.fn(async () => ({ aed: 0, why: "" }));
    r.ports.bid = asked;
    await r.pay();
    for (let h = 0; h < 8; h++) await r.tick(at(h));
    expect(asked).toHaveBeenCalledTimes(2);
    const job = "ads-order:o1";
    expect(await rows(r.records, job)).toHaveLength(1);
    await done(r.records, job, at(10));
    await r.tick(at(11));
    expect(asked).toHaveBeenCalledTimes(3);
    for (let h = 12; h < 16; h++) await r.tick(at(h));
    expect(asked).toHaveBeenCalledTimes(3);
    expect(await rows(r.records, job)).toHaveLength(1);
  });
});

describe("a catalogue the platform keeps refusing", () => {
  it("has one row; done builds once more, then a new row", async () => {
    const w = world(FEED, { refuse: "not eligible" });
    await approvedOrder(w.r);
    for (let h = 4; h < 12; h++) await w.step(at(h));
    const tried = w.built.length;
    const job = "ads-commerce:o1";
    expect(await rows(w.r.records, job)).toHaveLength(1);
    await done(w.r.records, job, at(20));
    await w.step(at(21));
    const once = w.built.length - tried;
    expect(once).toBe(2);
    for (let h = 22; h < 26; h++) await w.step(at(h));
    expect(w.built.length).toBe(tried + once);
    expect(await rows(w.r.records, job)).toHaveLength(1);
  });
});
