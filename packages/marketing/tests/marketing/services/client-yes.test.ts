// A client's material is used only on the client's own plain yes to
// exactly that thing. Through the real tool host: the question is filed
// as it goes out, and code alone reads what the client wrote after it.
import { describe, expect, it } from "vitest";
import { marketingPrint } from "../../../src/marketing";
import { CLEAN, picture, rig } from "./order-pictures-rig";

const png = (size = "900x600") => picture(`${size}.png`, "testsrc", size);

async function set(more: object = {}) {
  const t = await rig("client-onboarding", more);
  const bytes = png();
  const file = await t.upload(bytes);
  const up = (extra: object = {}, at = file) => t.call({ do: "upload",
    name: "screen", shows: "their screen", file: at, ...extra });
  const asked = () => t.asked("picture", marketingPrint(bytes));
  return { t, file, bytes, up, asked };
}

describe("only a plain yes is a yes", () => {
  it.each([["yes please"], ["Yes, go ahead."], ["ok"], ["نعم"],
    ["موافق"], ["تمام"], ["إي نعم، أكيد"], ["ماشي، تفضلوا"]])(
    "%s files it", async (words) => {
      const { t, up, asked } = await set();
      await asked();
      await t.said(words);
      const r = await up();
      expect(r.output.status, JSON.stringify(r)).toBe("filed");
    });

  it.each(["yes, except the prices page", "yes but not my son",
    "ok?", "yes, after I check", "hmm, maybe", "who will see it?",
    "نعم بس بدون الأسعار", "أوكي لكن مو الحين", "زين إذا غطيتوا الوجوه",
    "I don’t agree", "لا", "مو موافق", "no thanks"])(
    "%s files nothing", async (words) => {
      const { t, up, asked } = await set();
      await asked();
      await t.said(words);
      expect((await up()).output.status).toBe("refused");
      expect(await t.filed()).toEqual([]);
    });

  it("every message of the answer must be a plain yes", async () => {
    const { t, up, asked } = await set();
    await asked();
    await t.said("yes please");
    await t.said("but only on the home page");
    expect((await up()).output.status).toBe("refused");
    expect(await t.filed()).toEqual([]);
  });
});

describe("a yes is to the question asked", () => {
  it("our later message closes the question unanswered", async () => {
    const { t, up, asked } = await set();
    await asked();
    await t.wrote("Do you like blue?");
    await t.said("yes");
    expect((await up()).output.why).toMatch(/closed/);
    expect(await t.filed()).toEqual([]);
  });

  it("a question about another thing is no yes to this one", async () => {
    const { t, up } = await set();
    const id = await t.asked("page", "https://bakery.example/");
    await t.said("yes please");
    const r = await up({ consent: id });
    expect(r.output.why).toMatch(/not about this thing/);
    expect(await t.filed()).toEqual([]);
  });

  it("what was said before the question does not answer it", async () => {
    const { t, up, asked } = await set();
    await t.said("yes please");
    await asked();
    expect((await up()).output.why).toMatch(/open/);
  });
});

describe("a no stays with the thing", () => {
  it("a yes then a no takes it out, whatever we write after", async () => {
    const { t, up, asked } = await set();
    await asked();
    await t.said("yes");
    expect((await up()).output.status).toBe("filed");
    await t.wrote("Thank you.");
    await t.said("take it down");
    expect((await up()).output.why).toMatch(/answer is no/);
    expect(await t.filed()).toEqual([]);
    // only a new question with its own yes opens it again
    await t.said("yes please");
    expect((await up()).output.status).toBe("refused");
    await asked();
    await t.said("yes please");
    expect((await up()).output.status).toBe("filed");
  });

  it("the same bytes under another name stay refused", async () => {
    const { t, bytes, up, asked } = await set();
    await asked();
    await t.said("no");
    expect((await up()).output.status).toBe("refused");
    const again = await t.upload(bytes);
    const r = await up({ name: "fresh-name" }, again);
    expect(r.output.why).toMatch(/answer is no/);
    expect(await t.filed()).toEqual([]);
  });

  it("a doubt stops the use and takes nothing away", async () => {
    const { t, up, asked } = await set();
    await asked();
    await t.said("yes");
    await up();
    await t.wrote("Noted.");
    await t.said("please stop using the old one");
    expect((await up()).output.why).toMatch(/unclear/);
    expect(await t.filed()).toHaveLength(1);
  });

  it("a withdrawal stops the standing permission too", async () => {
    const { t, up } = await set();
    await t.said("don't use it");
    expect((await up()).output.status).toBe("refused");
  });
});

describe("our look at the bytes", () => {
  it.each([["private data", { privateData: true }],
    ["a real face", { face: true }], ["a child", { child: true }]])(
    "%s is refused, yes or no, with one row", async (why, bad) => {
      const { t, up, asked } = await set({
        looker: async () => ({ ...CLEAN, ...bad }) });
      expect((await up()).output.why).toMatch(why);
      await asked();
      await t.said("yes please");
      expect((await up()).output.why).toMatch(why);
      expect(await t.filed()).toEqual([]);
      const rows = await t.r.ports.store.list("demo-bakery" as never,
        "alarm");
      expect(rows.ok && rows.records.length).toBe(1);
    });

  it.each([["no looker", undefined], ["a look that cannot say",
    async () => ({ shows: "x", own: true, sharp: true,
      privateData: false })]])("%s holds it", async (_n, looker) => {
    const { t, up } = await set({ looker });
    expect((await up()).output.why).toMatch(/held until we have looked/);
    expect(await t.filed()).toEqual([]);
  });
});
