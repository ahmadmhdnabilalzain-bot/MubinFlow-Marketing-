// A live-style run of the intake chat for a Dubai dental clinic
// start-up with no site and no references: the contact is taken from
// sign-up and only confirmed, the three directions stand in for the
// references, and the client approves with one click. The agent and
// the reviewer are stubs; every gate is the real code.
import { describe, expect, it } from "vitest";
import {
  BRAND_NONE, BRIEF, CLIENT, LIST, READBACK, allOf, chatRig,
} from "./intake-chat-kit";

const FLOOR = (f: [string, string][]) => f.map(([field, value]) =>
  ({ field, value }));

describe("a Dubai clinic start-up", () => {
  it("is asked less, and approves with one click", async () => {
    const rig = await chatRig([
      (i) => ({ say: `Welcome! I have you as ${
        i.prefilled[0]?.value}: is that right? And what does your `
        + "business do?" }),
      () => ({ say: "A dental clinic in Jumeirah, lovely. Do you have a "
        + "website today?",
      sector: { words: "A family dental clinic in Jumeirah, Dubai.",
        id: "health" },
      floor: FLOOR([["contact", "Palm Dental Clinic, +971501234567"]]) }),
      () => ({ say: "No problem, we will build one. What should a "
        + "visitor do first, and why do patients choose you?",
      floor: FLOOR([["site", "none"], ["offer", "Dental care for families "
        + "in Dubai"]]) }),
      () => ({ say: "Got it. Which look feels right? Say show me three "
        + "directions if you have no sites you love.",
      floor: FLOOR([["action", "Book a visit on WhatsApp"],
        ["whyUs", "Gentle, same-week appointments"]]) }),
      () => ({ say: "Three directions: dark editorial luxury, clean Swiss "
        + "tech, warm minimalist. Which one, and how should the clinic "
        + "feel?",
      floor: FLOOR([["feel", "warm, trustworthy and approachable"]]) }),
      () => ({ say: "Warm minimalist it is. Pages, tools, language, "
        + "domain, launch date and where enquiries go?",
      directionPick: "warm-minimalist" }),
      () => ({ say: "Last: does the footer show your DHA licence number?",
        floor: FLOOR([["pages", "Home, treatments, team, contact"],
          ["tools", "WhatsApp booking"], ["language", "English and Arabic"],
          ["domain", "None yet: we buy one"], ["launch", "1 March"],
          ["enquiries", "WhatsApp, answered by the front desk"]]) }),
      (i) => ({ say: `Here is what we deliver: ${READBACK} Press Approve `
        + "or say yes.",
      floor: allOf("website", FLOOR([["licence",
        "DHA licence shown as given"]])).filter((f) => !i.state.floor[
        f.field]),
      brief: BRIEF, brandSource: BRAND_NONE, assets: { copy: true,
        photos: true, logo: true }, deliverables: LIST, ready: true }),
    ]);
    await rig.r.ports.store.create(CLIENT, "signup-account", {
      client: CLIENT, business: "Palm Dental Clinic",
      email: "hello@palm-dental.example", mobile: "+971501234567",
      createdAt: "2026-12-16T09:00:00.000Z" });
    const said = ["Yes that is right, a dental clinic in Jumeirah.",
      "No website yet.", "Book a visit; gentle same-week care.",
      "Not sure what I like.", "The warm one.", "Pages as you say.",
      "Yes please, the DHA number."];
    const log: string[] = [];
    const first = await rig.chat.start({ client: CLIENT, order: "o-1",
      service: "website" });
    expect(first.ok).toBe(true);
    for (const w of said) {
      const r = await rig.chat.reply(CLIENT, w);
      if (!r.ok) throw new Error(`${r.code}: ${r.message}`);
    }
    const bad = await rig.chat.confirm(CLIENT, "hmm");
    const click = await rig.chat.approve(CLIENT);
    const st = await rig.chat.state(CLIENT);
    if (!st.ok) throw new Error("no state");
    for (const t of st.record.turns) {
      log.push(`${t.from === "agent" ? "AGENT" : "CLIENT"} [${t.at}] `
        + t.text.replace(" I like example.com/cakes.", ""));
    }
    log.push(`CLIENT said "hmm" -> ${bad.ok ? "ok" : bad.message}`);
    log.push(`CLIENT pressed Approve -> ${click.ok ? "confirmed" : "no"}`);
    const asked = st.record.turns.filter((t) => t.from === "agent")
      .map((t) => (t.text.match(/\?/g) ?? []).length);
    log.push(`questions asked: ${asked.reduce((a, b) => a + b, 0)} in ${
      asked.length} agent turns`);
    console.log(`\n${log.join("\n")}\n`);
    expect(click.ok).toBe(true);
    expect(st.record.prefilled).toEqual({});
    expect(rig.seen[0]?.prefilled[0]?.field).toBe("contact");
    expect((await rig.chat.handOver(CLIENT)).ok).toBe(true);
  });
});
