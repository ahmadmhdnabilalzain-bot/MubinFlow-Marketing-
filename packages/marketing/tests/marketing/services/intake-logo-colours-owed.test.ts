// A logo whose colours nobody can name never stops the chat: asked
// once, then our team's, and payment waits for them (4lu).
import { marketingChatKey } from "@payroll/contract";
import { describe, expect, it } from "vitest";
import { marketingRowAnswer } from
  "../../../src/marketing/services/must-rulings";
import { marketingAsks } from "../../../src/marketing";
import { CLIENT } from "./intake-chat-kit";
import { base, floorOf, gateChat } from "./intake-gate-kit";

const ASKED = /Which colours are they\?/;
const TEAM = /Our team is reading your logo's colours/;
const GIVEN = { licence: "DED 4432", permits: "Permit 88" };
const turn = (over: object = {}) => ({ ...base, brandSource: undefined,
  floor: floorOf({ ...GIVEN, logoFiles: "logoFiles attached" }),
  ready: true, ...over });
const said = (hex: string) => ({ kind: "existing", logo: {
  file: "logo.pdf", from: "client-upload" }, colours: [{ hex,
  from: "client-upload" }], fonts: [], tone: [],
confirmedByClient: true });

/** The record as it was before files were read for colours. */
async function older(c: Awaited<ReturnType<typeof gateChat>>) {
  const key = marketingChatKey(CLIENT, "website");
  const had = await c.store.get(CLIENT, "intake-chat", key);
  if (!had.ok) throw new Error(had.message);
  const uploads = had.record.uploads.map(({ colours: _c, ...u }) => u);
  await c.store.replace(CLIENT, "intake-chat",
    { ...had.record, uploads }, had.version);
}

async function sent(o: Parameters<typeof gateChat>[0] = {
  colours: async () => [] }, before = async (
  _: Awaited<ReturnType<typeof gateChat>>) => {}) {
  const c = await gateChat(o);
  await c.say(`Licence DED 4432. Permit 88.`,
    turn({ floor: floorOf(GIVEN).filter((f) => f.field !== "logoFiles"),
      ready: false }));
  const up = turn({ ready: false });
  const put = async () => {
    await c.h.chat.upload(CLIENT, [{ name: "logo.pdf",
      bytes: new TextEncoder().encode("%PDF-1.4") }], "Our logo.");
  };
  await put();
  await before(c);
  await c.say("That is our logo.", up);
  const rows = async () => (await marketingAsks(c.store, CLIENT))
    .filter((a) => a.words.includes("logo.pdf"));
  const last = async () => (await c.record()).turns
    .filter((t) => t.from === "agent").at(-1)!.text;
  return { ...c, rows, last };
}

describe("colours nobody could read", () => {
  it("are asked once, and words of theirs settle it", async () => {
    const c = await sent();
    expect(await c.last()).toMatch(ASKED);
    expect(await c.rows()).toEqual([]);
    await c.say("Blue.", turn({ brandSource: said("0000FF") }));
    expect((await c.record()).brandSource).toMatchObject({
      colours: [{ hex: "0000FF" }] });
    expect(await c.rows()).toEqual([]);
  });

  it("unnamed, go to our team: the chat goes on, payment waits",
    async () => {
      const c = await sent();
      await c.say("I don't know them.", turn());
      expect(await c.rows()).toHaveLength(1);
      expect(await c.last()).toMatch(TEAM);
      expect((await c.record()).ready).toBe(true);
      expect((await c.h.chat.approve(CLIENT)).ok).toBe(true);
      expect(await c.door()).toEqual(
        ["our team is reading your logo's colours"]);
      expect((await c.h.chat.handOver(CLIENT)).ok).toBe(false);

      const [row] = await c.rows();
      await marketingRowAnswer(c.store, CLIENT, row!.id, "no idea");
      expect(await c.rows()).toHaveLength(1);
      await marketingRowAnswer(c.store, CLIENT, row!.id,
        "settled: #0e3a53 and C9A227");
      expect(await c.rows()).toEqual([]);
      expect(await c.door()).toEqual([]);
      const h = await c.h.chat.handOver(CLIENT);
      expect(h.ok && h.signed.brandSource).toMatchObject({ colours: [
        { hex: "0E3A53" }, { hex: "C9A227" }] });
    });

  it("named after the row, close it", async () => {
    const c = await sent();
    await c.say("I don't know them.", turn());
    await c.say("They are blue.", turn({ brandSource: said("0000FF") }));
    expect(await c.rows()).toEqual([]);
    // what any unconfirmed chat still owes, and no colours
    expect(await c.door()).toEqual(["your yes to the list of what you "
      + "will get", "your confirmation of the website answers"]);
  });
});

describe("a logo on file that was never read for colours", () => {
  it("is read now, from the kept file", async () => {
    const seen: string[] = [];
    const c = await sent({ colours: async (_b, ext) => {
      seen.push(ext);
      return ["0E3A53"];
    } }, older);
    expect(seen).toEqual(["pdf", "pdf"]);
    await c.say("Yes.", turn({ brandSource: { ...said("0E3A53"),
      colours: [] } }));
    expect((await c.record()).brandSource).toMatchObject({
      colours: [{ hex: "0E3A53" }] });
    expect(await c.rows()).toEqual([]);
  });

  it("that gives none is asked about, then our team's", async () => {
    const c = await sent({});
    expect(await c.last()).toMatch(ASKED);
    await c.say("I don't know them.", turn());
    expect(await c.rows()).toHaveLength(1);
    expect((await c.record()).ready).toBe(true);
  });
});
