// LEDGER 4rb, 4rf, 4qo: the council opens with the client's ambition
// and the leaders' standard, before any rule; a read statement is a
// supporting fact of a concept, never its whole idea; the five are
// different bets on the ambition.
import { describe, expect, it } from "vitest";
import {
  COUNCIL_SYSTEM, draftPrompt, packet,
} from "../../src/marketing/services/council-prompts";
import { input } from "./council-kit";

const kept = { logo: "ink.svg", files: ["ink.svg"], colours: ["0A0A0A"] };
const withContext = { ...input, orderContext: "Ambition: a massive "
  + "multi-sector technology company." };

describe("the council leads with the ambition", () => {
  it("opens the packet with the order context, before the core", () => {
    const p = packet(withContext, kept);
    expect(p.indexOf("THE CLIENT IN THEIR OWN WORDS"))
      .toBeLessThan(p.indexOf("website knowledge core"));
    expect(p).toContain("a massive multi-sector technology company");
  });
  it("calls the core a set of checks, not the brief", () => {
    expect(packet(withContext, kept)).toMatch(/checks your idea meets/);
  });
  it("makes a statement a supporting fact, not the idea", () => {
    const p = draftPrompt(withContext, kept, [], false, ["S1"], []);
    expect(p).toMatch(/supporting fact/);
    expect(p).toMatch(/lead with the[\s\S]*client's Ambition/);
  });
  it("sets the bar of the leaders and bans a list as the idea", () => {
    expect(COUNCIL_SYSTEM).toMatch(/leading technology companies/);
    expect(COUNCIL_SYSTEM).toMatch(/different bets/);
    expect(COUNCIL_SYSTEM).toMatch(/never the idea itself/);
  });
});
