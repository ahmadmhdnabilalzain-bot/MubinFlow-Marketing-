// An own edit filed and then not taken: the client's view says why and
// the team has a row. Stand-ins.
import { expect, it } from "vitest";
import { at, own, rig } from "./ads-kit";

it.each([["the gate", "Guaranteed bread", "a claim we do not make"]])(
  "says why an edit %s refuses was not taken", async (_n, en, why) => {
    const r = rig();
    await r.pay();
    r.st.linked = [own("meta"), own("tiktok")];
    await r.tick(at(0));
    r.act({ kind: "edit", creative: "cr-meta", en, ar: "خبز", at: at(1) });
    await r.tick(at(1));
    const c = (await r.state()).creatives["cr-meta"]!;
    expect(c.creative.text.en).toBe("Fresh bread");
    expect(c.refused).toContain(why);
    const rows = (await r.records.list<{ reasons: string[] }>(
      "senior-queue")).filter((x) => x.key.includes("edit-refused"));
    expect(rows).toHaveLength(1);
    expect(rows[0]!.value.reasons[0]).toContain(why);
    r.act({ kind: "edit", creative: "cr-meta", en: "Warm bread",
      ar: "خبز دافئ", at: at(2) });
    await r.tick(at(2));
    expect((await r.state()).creatives["cr-meta"]!.refused)
      .toBeUndefined();
  });

it("says why an edit after the campaign is made was not taken",
  async () => {
    const r = rig();
    await r.pay();
    r.st.linked = [own("meta"), own("tiktok")];
    await r.tick(at(0));
    await r.yes("cr-meta"); await r.yes("cr-tiktok");
    await r.tick(at(1)); await r.tick(at(2));
    expect((await r.state()).built.meta).toBeDefined();
    r.act({ kind: "edit", creative: "cr-meta", en: "Warm bread",
      ar: "خبز دافئ", at: at(3) });
    await r.tick(at(3));
    expect((await r.state()).creatives["cr-meta"]!.refused)
      .toContain("campaign is already made");
  });
