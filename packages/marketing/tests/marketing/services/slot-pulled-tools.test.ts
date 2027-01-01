// A pulled slot buys nothing: a paid call is refused before it starts.
import { describe, expect, it } from "vitest";
import { CLIENT, said } from "./m2a-kit";
import { make, mkRig } from "./mk-kit";

const PIECE = "rim-202702-001";

describe("media_make for a pulled slot", () => {
  it.each([["pulled", true], ["planned", false]])(
    "where the calendar says %s", async (status, refused) => {
      const r = await mkRig({ piece: PIECE });
      const l: any = await r.ports.store.list(CLIENT, "document");
      const got = l.records.find((x: any) =>
        x.record.envelope.artifact === "content-calendar");
      const body = structuredClone(got.record.body);
      body.postAssetsAndApprovals[0].publishStatus = status;
      expect(await r.ports.store.replace(CLIENT, "document",
        { ...got.record, body }, got.version)).toMatchObject({ ok: true });
      const h = await r.run("generation-specialist", "generation-plan",
        PIECE);
      const a: any = await h.call("media_make",
        { ...make("still-one", "key-still-1"), piece: PIECE });
      expect(String(said(a)).includes("no longer")).toBe(refused);
      expect(r.media.log).toHaveLength(refused ? 0 : 1);
    });

  it("uses the kept work once set back, buying nothing again", async () => {
    const r = await mkRig({ piece: PIECE });
    const say = async (status: string) => {
      const l: any = await r.ports.store.list(CLIENT, "document");
      const got = l.records.find((x: any) =>
        x.record.envelope.artifact === "content-calendar");
      const body = structuredClone(got.record.body);
      body.postAssetsAndApprovals[0].publishStatus = status;
      await r.ports.store.replace(CLIENT, "document",
        { ...got.record, body }, got.version);
    };
    const h = await r.run("generation-specialist", "generation-plan", PIECE);
    const ask = async () => await h.call("media_make",
      { ...make("still-one", "key-still-1"), piece: PIECE }) as any;
    expect((await ask()).output.replayed).toBe(false);
    await say("pulled");
    expect(String(said(await ask()))).toContain("no longer");
    await say("planned");
    expect((await ask()).output.replayed).toBe(true);
    expect(r.media.log).toHaveLength(1);
  });
});
