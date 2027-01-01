// The audit of the order flow: the client is not asked what we know,
// a licence is asked only of sectors that need one, "show me three
// " is a normal answer, and confirming is one click or a
// short yes in either language, with a friendly refusal otherwise.
import { describe, expect, it } from "vitest";
import { MARKETING_INTAKE_SERVICES, marketingClientArabicShown }
  from "@payroll/contract";
import {
  marketingChatMissing, marketingChatProblems, marketingIntakeSet,
  marketingIsConfirmWord,
} from "../../../src/marketing";
import {
  BRAND_NONE, BRIEF, CLIENT, GUARD, LIST, NEW_FLOOR, READBACK, SITE,
  UPGRADE_FLOOR, heldRig,
} from "./intake-chat-kit";

const OPEN = { client: CLIENT, order: "o-1", service: "website" as const };
const ready = (floor = NEW_FLOOR, sector?: { words: string; id: string }) =>
  () => ({ say: `Shall I send this? ${READBACK}`, floor, brief: BRIEF,
    brandSource: BRAND_NONE, ...GUARD, ready: true,
    ...(sector ? { sector } : {}) });

async function confirmable() {
  const rig = await heldRig([() => ({ say: "What does the business do?" }),
    ready()]);
  await rig.chat.start(OPEN);
  const r = await rig.chat.reply(CLIENT, "A bakery");
  expect(r.ok && r.state.ready).toBe(true);
  return rig;
}

describe("confirming", () => {
  it.each(["yes", "Yes!", "ok", "Approve", "confirmed.", "نعم", "موافق",
    "تمام", "تم التأكيد"])("takes %s as a yes", async (word) => {
    const rig = await confirmable();
    expect((await rig.chat.confirm(CLIENT, word)).ok).toBe(true);
    const st = await rig.chat.state(CLIENT);
    const last = st.ok ? st.record.turns.at(-1) : undefined;
    expect(last).toMatchObject({ from: "client", text: word.trim(),
      at: expect.any(String) });
    expect(st.ok && st.record.confirmedAt).toEqual(last?.at);
  });
  it("is one click on Approve, and the record says so", async () => {
    const rig = await confirmable();
    expect((await rig.chat.approve(CLIENT)).ok).toBe(true);
    const st = await rig.chat.state(CLIENT);
    expect(st.ok && st.record.status).toBe("confirmed");
    expect(st.ok && st.record.turns.at(-1)?.text)
      .toBe("[the client pressed Approve]");
    expect((await rig.chat.handOver(CLIENT)).ok).toBe(true);
  });
  it("keeps any other words in the chat, and confirms nothing", async () => {
    for (const no of ["Confirmed, but add a blog", "maybe", ""]) {
      const rig = await confirmable();
      await rig.chat.confirm(CLIENT, no);
      const st = await rig.chat.state(CLIENT);
      if (!st.ok) throw new Error("no state");
      expect(st.record.status, no).toBe("open");
      expect(st.record.confirmedAt, no).toBeUndefined();
      // what they typed is never dropped
      if (no) {
        expect(st.record.turns.some((t) => t.from === "client"
          && t.text === no), no).toBe(true);
      }
      expect((await rig.chat.handOver(CLIENT)).ok, no).toBe(false);
    }
  });
  it("says nothing of the process when it is not ready yet", async () => {
    const rig = await heldRig([() => ({ say: "What does the business do?" })]);
    await rig.chat.start(OPEN);
    const a = await rig.chat.approve(CLIENT);
    const b = await rig.chat.confirm(CLIENT, "yes");
    for (const r of [a, b]) {
      expect(r).toMatchObject({ ok: false, code: "not-ready" });
      if (!r.ok) expect(r.message).not.toMatch(
        /intake|reviewer|record|required|gate/i);
    }
  });
  it("knows the synonyms of every set", () => {
    for (const s of MARKETING_INTAKE_SERVICES) {
      expect(marketingIsConfirmWord(marketingIntakeSet(s), "OK")).toBe(true);
      expect(marketingIsConfirmWord(marketingIntakeSet(s), "no")).toBe(false);
    }
  });
});

describe("the permit", () => {
  it("is asked only of a sector the set names", async () => {
    let asked = 0;
    for (const s of MARKETING_INTAKE_SERVICES) {
      const set = marketingIntakeSet(s);
      const q = set.stages.flatMap((x) => x.questions)
        .find((x) => x.id === "permits");
      if (!q) continue;
      asked += 1;
      expect(q.required).toBe(false);
      expect(q.requiredFor).toContain("health");
      expect(q.requiredFor).not.toContain("software");
    }
    expect(asked).toBeGreaterThan(0);
  });
  it("is required for a clinic and not for a software house", async () => {
    const noLicence = NEW_FLOOR.filter((f) => f.field !== "permits");
    const rig = await heldRig([() => ({ say: "What do you do?" }),
      ready(noLicence, { words: "A dental clinic in Dubai", id: "health" })]);
    await rig.chat.start(OPEN);
    const r = await rig.chat.reply(CLIENT, "A dental clinic");
    // the seat never asks it: the app does, and nothing is ready
    expect(r.ok && r.state.ready).toBe(false);
    const st = await rig.chat.state(CLIENT);
    if (!st.ok) throw new Error("no state");
    expect(st.record.turns.at(-1)!.text).toMatch(/needs a permit/);
    expect(marketingChatMissing(st.record)).toEqual(["permits"]);
    // a software house needs no permit (5dq)
    const soft = { ...st.record, sector: "software" };
    expect(marketingChatMissing(soft)).toEqual([]);
  });
});

describe("the examples the client likes", () => {
  it("lets a client with none go on", async () => {
    const floor = NEW_FLOOR.map((f) => f.field === "references"
      ? { field: "references", value: "none" } : f);
    const rig = await heldRig([() => ({ say: "What do you do?" }), () => ({
      say: `Shall I send this? ${READBACK}`, floor, brief: BRIEF,
      brandSource: BRAND_NONE, assets: GUARD.assets, deliverables: LIST,
      ready: true })]);
    await rig.chat.start(OPEN);
    const r = await rig.chat.reply(CLIENT, "none in mind");
    expect(r.ok && r.state.ready).toBe(true);
  });
});

describe("what is already known", () => {
  async function seeded(site?: string) {
    const rig = await heldRig([() => ({ say: "Hello" }),
      () => ({ say: "Thanks" })]);
    const { store } = rig.r.ports;
    await store.create(CLIENT, "signup-account", { client: CLIENT,
      business: "Palm Dental Clinic", email: "hello@palm-dental.example",
      mobile: "+971501234567", createdAt: "2026-12-16T09:00:00.000Z" });
    if (site) {
      await store.create(CLIENT, "intake", { client: CLIENT, files: [],
        socialLinks: [], notesData: "", website: site,
        submittedAt: "2026-12-16T09:00:00.000Z" });
    }
    return rig;
  }
  it("puts the contact in at the start, to confirm", async () => {
    const rig = await seeded();
    const r = await rig.chat.start(OPEN);
    expect(r.ok).toBe(true);
    const st = await rig.chat.state(CLIENT);
    if (!st.ok) throw new Error("no state");
    expect(st.record.floor["contact"]?.value).toBe(
      "Palm Dental Clinic, +971501234567");
    expect(st.record.prefilled).toEqual({ contact: "sign-up" });
    expect(rig.seen[0]?.prefilled).toEqual([{ field: "contact", value:
      "Palm Dental Clinic, +971501234567", source: "sign-up" }]);
    expect(marketingChatMissing(st.record)).not.toContain("contact");
    expect(marketingChatProblems(st.record, true).join())
      .toMatch(/still to be confirmed or corrected.*contact/);
  });
  it("clears it when the client confirms or corrects", async () => {
    const rig2 = await heldRig([() => ({ say: "Hi" }), () => ({
      say: "Noted", floor: [{ field: "contact", value: "Palm, 0509998888" }],
      sector: { words: "A dental clinic", id: "health" } })]);
    await rig2.r.ports.store.create(CLIENT, "signup-account", {
      client: CLIENT, business: "Palm Dental Clinic",
      email: "hello@palm-dental.example", mobile: "+971501234567",
      createdAt: "2026-12-16T09:00:00.000Z" });
    await rig2.chat.start(OPEN);
    expect((await rig2.chat.reply(CLIENT, "Use 0509998888")).ok).toBe(true);
    const st = await rig2.chat.state(CLIENT);
    expect(st.ok && st.record.prefilled).toEqual({});
    expect(st.ok && st.record.floor["contact"]?.value)
      .toBe("Palm, 0509998888");
  });
  it("takes the site from the client's record and surveys it", async () => {
    const rig = await seeded(SITE);
    await rig.chat.start(OPEN);
    const st = await rig.chat.state(CLIENT);
    if (!st.ok) throw new Error("no state");
    expect(st.record.floor["site"]?.value).toBe(SITE);
    expect(st.record.scenario).toBe("upgrade");
    expect(st.record.study?.read).toBe(true);
    expect(st.record.prefilled).toMatchObject({ site: "sign-up" });
    expect(UPGRADE_FLOOR.find((f) => f.field === "site")?.value)
      .toBe(SITE);
  });
});
