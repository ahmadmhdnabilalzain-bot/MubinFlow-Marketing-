// A client who gave their logo has a brand: "none" beside it goes back
// to the seat, and the file alone is enough to record it (4lu).
import { describe, expect, it } from "vitest";
import { marketingBrandKept, MarketingBrandSource } from
  "@payroll/contract";
import { marketingChatProblems } from
  "../../../src/marketing/services/intake-chat-fields";
import { gateChat, ready } from "./intake-gate-kit";

const FILE = "the client gave their logo";
const problems = (st: any) => marketingChatProblems(st, true)
  .filter((p) => p.includes(FILE));
const own = { kind: "existing", logo: { file: "logo.svg",
  from: "client-upload" }, colours: [], fonts: [], tone: [],
confirmedByClient: true };

describe("their own logo and no brand", () => {
  it("is a problem, and recorded from the file it is none", async () => {
    const c = await gateChat();
    await c.say("Licence DED 4432. Permit 88.",
      ready({ licence: "DED 4432", permits: "Permit 88" }));
    const st = await c.record();
    const ref = st.floor["logoFiles"]!.file!;
    const held = { ...st, uploads: st.uploads.some((u) => u.ref === ref)
      ? st.uploads : [{ name: "logo.svg", ref, read: true, summary: "",
        at: st.turns[0]!.at }] };
    expect(problems({ ...held, brandSource: { kind: "none" } }))
      .toHaveLength(1);
    expect(problems({ ...held, brandSource: own })).toEqual([]);
    // no file of theirs on the line: none stands
    expect(problems({ ...held, uploads: [],
      brandSource: { kind: "none" } })).toEqual([]);
  });

  it("needs no colours from a file they gave, but does from a site", () => {
    const src = MarketingBrandSource.parse(own);
    expect(marketingBrandKept(src)).toMatchObject({ colours: [] });
    expect(MarketingBrandSource.safeParse({ ...own,
      logo: { file: "logo.svg", from: "current-site" } }).success)
      .toBe(false);
  });
});
