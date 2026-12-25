import { describe, expect, it } from "vitest";
import { marketingSetup } from "../../../src/marketing";
import { peopleRig } from "./people-kit";

const rigged = async () => {
  const r = await peopleRig();
  return { ...r, setup: marketingSetup(r.ports as any) };
};
const rec = async (r: any, c: string, key: string) =>
  ((await r.host.ports.store.get(r.client, c, key)) as any).record;
const audits = async (r: any) =>
  ((await r.host.ports.audit.list(r.client)) as any).entries
    .filter((e: any) => e.kind === "setting");

describe("the set-up steps", () => {
  it("keeps the business and where it is", async () => {
    const r = await rigged();
    const o: any = await r.setup.saveBusiness({ session: r.owner,
      client: r.client, names: { en: "Sample Shop", ar: "متجر العينة" },
      sector: "retail", languages: ["en", "ar"], where: "Dubai" });
    expect(o).toMatchObject({ ok: true });
    expect(await rec(r, "profile", r.client)).toMatchObject({
      sector: "retail", names: { en: "Sample Shop" } });
    expect((await rec(r, "intake", r.client)).notesData)
      .toContain("Where: Dubai");
    expect((await audits(r)).length).toBe(1);
  });
  it("keeps the silence window and refuses a wrong one", async () => {
    const r = await rigged();
    expect(await r.setup.saveSilence({ session: r.owner, client: r.client,
      hours: 48 })).toMatchObject({ ok: true });
    expect((await rec(r, "settings", r.client)).silenceApprovesAfterHours)
      .toBe(48);
    await r.setup.saveSilence({ session: r.owner, client: r.client,
      hours: null });
    expect((await rec(r, "settings", r.client)).silenceApprovesAfterHours)
      .toBeNull();
    for (const hours of [0, 721, 1.5]) {
      expect(await r.setup.saveSilence({ session: r.owner,
        client: r.client, hours })).toMatchObject({ ok: false,
        code: "bad-input" });
    }
  });
  it("keeps the choices and the Arabic box, one at a time", async () => {
    const r = await rigged();
    const save = (c: object) => r.setup.saveChoices({ session: r.owner,
      client: r.client, ...c });
    expect(await save({ messages: "client", considerArabic: true }))
      .toMatchObject({ ok: true });
    await save({ comments: "agency" });
    expect(await rec(r, "settings", r.client)).toMatchObject({
      messages: "client", comments: "agency",
      considerArabic: true, replies: null });
  });
  it("refuses a choice that is free text", async () => {
    const r = await rigged();
    expect(await r.setup.saveChoices({ session: r.owner,
      client: r.client, messages: "maybe, ask me later" }))
      .toMatchObject({ ok: false, code: "bad-input" });
    expect((await rec(r, "settings", r.client))?.messages)
      .toBeUndefined();
  });
  it("takes no business fact as a tick (5by)", async () => {
    const r = await rigged();
    for (const c of [{ offers: "no" }, { leads: "whatsapp" },
      { focus: "uae" }]) {
      expect(await r.setup.saveChoices({ session: r.owner,
        client: r.client, ...c }))
        .toMatchObject({ ok: false, code: "bad-input" });
    }
  });
  it("writes no budget when no sum is given, else the sums", async () => {
    const r = await rigged();
    expect(await r.setup.saveBudgets({ session: r.owner,
      client: r.client })).toMatchObject({ ok: true, already: true });
    const o: any = await r.setup.saveBudgets({ session: r.owner,
      client: r.client, contentCreating: "500.00" });
    expect(o.ok).toBe(true);
    const b = await rec(r, "period-budget", "2026-12-01-31d");
    expect(b.budgets).toEqual({ contentCreating: "500.00",
      boostingAndOthers: "0.00" });
  });
  it("keeps content choice and platforms and works the scope again",
    async () => {
      const r = await rigged();
      expect(await r.setup.saveContentChoice({ session: r.owner,
        client: r.client, choice: { mode: "experts" } }))
        .toMatchObject({ ok: true });
      expect(await rec(r, "content-choice", r.client).then(
        (x: any) => x.mode)).toBe("experts");
      expect(await r.setup.savePlatforms({ session: r.owner,
        client: r.client, platforms: [{ platform: "instagram",
          url: "https://instagram.com/sample" }] }))
        .toMatchObject({ ok: true });
      expect((await rec(r, "intake", r.client)).socialLinks)
        .toEqual([{ platform: "instagram",
          url: "https://instagram.com/sample" }]);
    });
  it("is the client owner's alone, and only for its own client",
    async () => {
      const r = await rigged();
      for (const session of [r.member, r.operator]) {
        expect(await r.setup.saveSilence({ session, client: r.client,
          hours: 12 })).toMatchObject({ ok: false, code: "wrong-role" });
      }
      expect(await r.setup.saveSilence({ session: r.other,
        client: r.client, hours: 12 })).toMatchObject({ ok: false,
        code: "not-this-client" });
    });
  it("refuses a card number in the sector", async () => {
    const r = await rigged();
    expect(await r.setup.saveBusiness({ session: r.owner,
      client: r.client, names: { en: "A", ar: "متجر" },
      sector: "4111 1111 1111 1111", languages: ["en"] }))
      .toMatchObject({ ok: false, code: "card-number-refused" });
  });

});
