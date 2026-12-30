// A refused key is no answer and no try on an ads order: the team has a
// row at once, nothing gives up, and the order goes on once it works.
import { describe, expect, it } from "vitest";
import { accountFault } from "../../../tools/lib/seat-silence.mjs";
import { at, C, own, rig } from "./ads-kit";

async function rows(r: ReturnType<typeof rig>) {
  const got = await r.e.host.ports.store.list(C, "alarm",
    (a) => !a.closedAt);
  if (!got.ok) throw new Error("rows not read");
  return got.records.map((x) => x.record.subject as string);
}

async function run(refused: boolean) {
  const r = rig();
  const real = r.ports.preview.show;
  const maker = { calls: 0, back: !refused };
  r.ports.preview.show = async (...a) => {
    maker.calls++;
    if (!maker.back) throw accountFault("the key was refused");
    return real(...a);
  };
  await r.pay();
  r.st.linked = [own("meta"), own("tiktok")];
  return { r, maker };
}

describe("a refused key on the ads maker", () => {
  it("is one row at once, and no try is counted", async () => {
    const { r } = await run(true);
    await r.tick(at(0));
    await r.tick(at(12));
    const s = await r.state();
    expect(s.failures["make"] ?? 0).toBe(0);
    expect(await rows(r)).toHaveLength(1);
  });

  it("40 days: still no try counted, one row", async () => {
    const { r } = await run(true);
    for (let h = 0; h <= 960; h += 12) await r.tick(at(h));
    expect((await r.state()).failures["make"] ?? 0).toBe(0);
    expect(await rows(r)).toHaveLength(1);
  });

  it("works again after 30 days: goes on, the row closes", async () => {
    const { r, maker } = await run(true);
    for (let h = 0; h <= 720; h += 12) await r.tick(at(h));
    maker.back = true;
    for (let h = 732; h <= 840; h += 12) await r.tick(at(h));
    expect((await r.state()).step).not.toBe("make");
    expect(await rows(r)).toHaveLength(0);
  });
});
