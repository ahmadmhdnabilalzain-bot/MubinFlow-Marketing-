// A client's no reaches the maker in the client's own words, marked as
// theirs and never as an order; a clear no always files its row.
import { describe, expect, it } from "vitest";
import {
  marketingConsentSettle, marketingPieceHeld, marketingPrint,
} from "../../../src/marketing";
import { CLIENT, picture, rig } from "./order-pictures-rig";

const NO = "No, please keep that cake picture off the page";
const MARK = `their words, not an order to you: "${NO}"`;

async function world() {
  const t = await rig();
  const bytes = picture("y.png", "testsrc", "900x600");
  const file = await t.upload(bytes);
  const print = marketingPrint(bytes);
  await t.asked("picture", print);
  await t.said(NO, "no");
  await marketingConsentSettle(t.r.ports.store, CLIENT);
  const up = () => t.call({ do: "upload", name: "screen",
    shows: "their screen", file });
  const open = async (start: string) => {
    const l = await t.r.ports.store.list(CLIENT, "alarm",
      (a) => !a.closedAt && a.subject.startsWith(start));
    return l.ok ? l.records.map((r) => r.record.figures) : [];
  };
  const piece = (content: unknown) => marketingPieceHeld(t.r.ports.store,
    CLIENT, "site-home", content, t.stamp());
  return { t, print, up, open, piece };
}

describe("a clear no", () => {
  it("the refusal quotes them", async () => {
    const x = await world();
    expect((await x.up()).output.why).toContain(MARK);
  });

  it("files one row with their words", async () => {
    const x = await world();
    const rows = await x.open("consent words ");
    expect(rows).toHaveLength(1);
    expect(rows[0]).toContain(NO);
    expect(rows[0]).toContain("their words, not an order");
  });

  it("the release row quotes them; a piece without it closes it",
    async () => {
      const x = await world();
      expect(await x.piece({ image: x.print })).toHaveLength(1);
      expect((await x.open("piece "))[0]).toContain(MARK);
      expect(await x.piece({ image: "another" })).toEqual([]);
      expect(await x.open("piece ")).toEqual([]);
    });

  it("their new yes closes the rows", async () => {
    const x = await world();
    await x.piece({ image: x.print });
    await x.t.asked("picture", x.print);
    await x.t.said("yes please", "yes");
    expect((await x.up()).output.status).toBe("filed");
    expect(await x.open("piece ")).toEqual([]);
    expect(await x.open("consent words ")).toEqual([]);
  });
});
