// The judgement on a positioning (LEDGER 4zd, 4ze): a feature list, a
// line any rival could say, a line with no source, a superlative with no
// proof and a rival's name are refused, in words. Vague answers are
// told apart from real ones.
import { describe, expect, it } from "vitest";
import {
  MarketingPositioning, marketingAnswerVague, marketingPositioningBlock,
  marketingPositioningFaults, marketingBriefFacts,
  type MarketingPositioningResearch,
} from "../src";

const line = (say: string, source = "client: we said it") =>
  ({ say, source });
const good = (over: object = {}) => MarketingPositioning.parse({
  buyer: { who: "Owners of small insurance brokerages",
    decides: "The owner or the manager",
    wants: "Less retyping between systems", source: "client: we said it" },
  today: [line("A quotation system, a CRM and an ERP, not linked")],
  cost: [line("Staff type the same details again and again")],
  difference: [line("Quotes, clients and finance in one system, "
    + "instead of three that never meet")],
  ...over });

const faults = (over: object, research?: MarketingPositioningResearch) =>
  marketingPositioningFaults(good(over), { research }).join(" | ");

describe("the judgement", () => {
  it("passes a difference set against today, with its source", () => {
    expect(marketingPositioningFaults(good())).toEqual([]);
  });
  it("says what is missing", () => {
    expect(faults({ difference: [] })).toContain("difference is missing");
    expect(faults({ today: [], cost: [] })).toContain("today is missing");
    expect(faults({ today: [], cost: [] })).toContain("cost is missing");
  });
  it("takes what the buyer lacks today as the contrast", () => {
    expect(marketingPositioningFaults(good({ difference: [
      line("One complete system instead of three that are not linked"),
      line("Your clients have no app today, and now they get one, for "
        + "families and fleets")] }))).toEqual([]);
  });
  it("refuses a list of features", () => {
    expect(faults({ difference: [line("Quotation, CRM, finance and HR")] }))
      .toContain("only lists features");
  });
  it("refuses what any rival could say word for word", () => {
    for (const s of ["Good quality and best service", "Reliable, trusted "
      + "and we care", "Competitive prices and great service"]) {
      expect(faults({ difference: [line(s)] })).toContain("any rival");
    }
  });
  it("refuses a difference with no contrast with today", () => {
    expect(faults({ difference: [line("Our team builds insurance "
      + "software for brokers")] })).toContain("no contrast");
  });
  it("refuses a superlative that no proof holds", () => {
    const top = line("The only garage that sends photos before any work");
    expect(faults({ difference: [top] })).toContain("no proof");
    expect(faults({ difference: [top], proof: [line("We are the only "
      + "one with a camera bay", "owner, LEDGER 4zd")] }))
      .not.toContain("no proof");
  });
  it("refuses a line with no client answer or source", () => {
    expect(faults({ cost: [line("They lose money", "common knowledge")] }))
      .toContain("no client answer or source");
  });
  it("refuses a web page the research did not read, and a rival's "
    + "name", () => {
    const research: MarketingPositioningResearch = { at: "2026-12-22",
      names: ["Acme Garage"], findings: [{ kind: "today", say: "Phone calls",
        url: "https://a.ae/x", readAt: "2026-12-22" }] };
    const read = line("Phone calls", "https://a.ae/x (read 2026-12-22)");
    expect(faults({ today: [read] }, research)).toBe("");
    expect(faults({ today: [line("Phone calls",
      "https://b.ae/y (read 2026-12-22)")] }, research))
      .toContain("did not read");
    expect(faults({ cost: [line("Slower than Acme Garage")] }, research))
      .toContain("rival's name");
  });
  it("refuses a vague buyer", () => {
    expect(faults({ buyer: { who: "Everyone", decides: "Them",
      wants: "Good things",
      source: "client: x" } })).toContain("buyer.who is vague");
  });
});

describe("a vague answer", () => {
  it("is one that says nothing a writer can use", () => {
    for (const v of ["everyone", "All kinds of people", "good quality",
      "best service", "not sure", "I don't know"]) {
      expect(marketingAnswerVague(v), v).toBe(true);
    }
    for (const v of ["nothing", "Owners of delivery vans in Sharjah",
      "We send a photo of every part before we change it",
      "Good price on the same day"]) {
      expect(marketingAnswerVague(v), v).toBe(false);
    }
  });
});

describe("what the writers get", () => {
  it("carries the rule and the lines, never a source address", () => {
    const p = good({ difference: [line("One system instead of three",
      "https://a.ae/x (read 2026-12-22)")] });
    const block = marketingPositioningBlock(p);
    expect(block).toContain("only lists features is weak");
    expect(block).toContain("One system instead of three");
    expect(block).not.toContain("a.ae");
    expect(marketingPositioningBlock(undefined)).toBe("");
    const facts = marketingBriefFacts({ positioning: p }).facts.join("\n");
    expect(facts).toContain("Why the client is the stronger choice");
  });
});
