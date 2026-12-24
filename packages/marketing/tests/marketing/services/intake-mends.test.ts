// Four things that lose a client, each held by code or handed to the
// watch: agreeing to a term the service does not keep, using a claim
// from a client's file without asking, a read-back that leaves a fact
// out, and a delivery date the owner never set.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  marketingClaimsProblems, marketingDateFault, marketingReadBackMissing,
  marketingServiceTerms, marketingWatchInput,
} from "../../../src/marketing";

const need = { id: "price", what: "Price per child", step: "copy",
  why: "schools ask", without: "it is guessed", must: true,
  way: "ask" as const, status: "met" as const,
  answer: "AED 65 per child, minimum 25" };

describe("a term is never agreed before it is checked", () => {
  it("tells the social terms, silence included", () => {
    const t = marketingServiceTerms("organic-social").join(" ");
    expect(t).toMatch(/not answered.*approved/i);
    expect(t).toMatch(/2 UAE working days/);
    expect(t).toMatch(/5 UAE working days after payment/);
  });
  it("says what a social month holds, as the packages are filed", () => {
    const held = JSON.parse(readFileSync(new URL(
      "../../../../../org/packages.json", import.meta.url), "utf8")) as
      { packages: { piecesPerMonth: number }[] };
    const t = marketingServiceTerms("organic-social").join(" ");
    for (const p of held.packages) {
      expect(t).toContain(`${p.piecesPerMonth} pieces`);
    }
  });
  it("gives the watch the terms of the service", () => {
    const i = marketingWatchInput({ service: "organic-social", turns: [],
      brief: {}, ready: false } as never, "Agreed.", false);
    expect(i.terms).toEqual(marketingServiceTerms("organic-social"));
  });
  it("sets no date for any other service", () => {
    for (const s of ["website", "logo-identity", "search-optimisation",
      "paid-social"] as const) {
      expect(marketingServiceTerms(s).join(" "))
        .toContain("I cannot promise a date yet");
    }
  });
});

const file = { name: "note.txt", ref: "r1", read: true,
  summary: "All work made in our lab.", at: "2026-12-24T08:00:00Z" };
const said = { from: "client" as const, at: file.at,
  text: "Honestly the frames are made outside." };
const lab = { file: "note.txt", claim: "All work made in our lab" };

describe("a claim in a client's file is asked about first", () => {
  const st = (claims?: object[]) => ({ uploads: [file], turns: [said],
    ...(claims ? { claims } : {}) }) as never;
  it("stops while a read file has no claim listed", () => {
    expect(marketingClaimsProblems(st()).join(" ")).toContain("note.txt");
  });
  it("stops while a claim is not answered", () => {
    expect(marketingClaimsProblems(st([lab])).join(" "))
      .toContain("All work made in our lab");
  });
  it("takes only words the client typed as the answer", () => {
    expect(marketingClaimsProblems(st([{ ...lab,
      answer: "Yes all of it is ours" }]))).toHaveLength(1);
    expect(marketingClaimsProblems(st([{ ...lab,
      answer: "the frames are made outside" }]))).toEqual([]);
  });
  it("passes a dropped claim and a file that makes none", () => {
    expect(marketingClaimsProblems(st([{ ...lab, dropped: true }])))
      .toEqual([]);
    expect(marketingClaimsProblems(st([{ file: "note.txt",
      claim: "none" }]))).toEqual([]);
  });
});

describe("the read-back shows every fact met", () => {
  it("names the fact that is missing", () => {
    expect(marketingReadBackMissing("We deliver: 1 page.", [need]))
      .toEqual(["Price per child: AED 65 per child, minimum 25"]);
  });
  it("passes when the client's answer is shown", () => {
    expect(marketingReadBackMissing(
      "Price: AED 65 per child,\nminimum 25.", [need])).toEqual([]);
  });
  it("wants the answer written down for a met fact", () => {
    const { answer: _a, ...bare } = need;
    expect(marketingReadBackMissing("anything", [bare]).join(" "))
      .toMatch(/Price per child.*`answer`/);
  });
  it("shows how the work goes round what cannot be had", () => {
    const gone = { ...need, way: "cannot" as const, answer: undefined,
      around: "No prices on the page" };
    expect(marketingReadBackMissing("We deliver.", [gone]))
      .toEqual(["Price per child: No prices on the page"]);
  });
});

describe("only a day the owner set is said", () => {
  it("refuses a date for a service that has none", () => {
    for (const say of ["Your site will be live in 2 weeks.",
      "We can deliver the logo by 5 January.",
      "It will be ready within three working days."]) {
      expect(marketingDateFault(say, "website")).toContain(
        "I cannot promise a date yet");
    }
  });
  it("passes the honest line and the client's own date", () => {
    for (const say of ["I cannot promise a date yet; it is written in "
      + "front of you before you pay, and you decide then.",
    "You need it by 5 January. I cannot promise that date yet.",
    "Will your shop be open in 2 weeks?"]) {
      expect(marketingDateFault(say, "website")).toBeNull();
    }
  });
  it("passes the set social days and no others", () => {
    expect(marketingDateFault("Your first post will go out 5 UAE working "
      + "days after payment at the earliest.", "organic-social")).toBeNull();
    expect(marketingDateFault("Your first post will go out in 3 days.",
      "organic-social")).not.toBeNull();
  });
});
