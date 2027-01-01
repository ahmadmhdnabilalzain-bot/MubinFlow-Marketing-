// A client who gave their logo has a brand: "none" beside it goes back,
// and its colours are the file's own, counted by code (4lu).
import { describe, expect, it } from "vitest";
import {
  marketingBrandKept, marketingConceptBrandProblems,
  MarketingBrandSource,
} from "@payroll/contract";
import { marketingChatProblems } from
  "../../../src/marketing/services/intake-chat-fields";
import { marketingColourless, marketingLogoColoured } from
  "../../../src/marketing/services/intake-logo-colours";
import { logoColours } from "../../../../intake-reader/src/colours";
import { groundFacts } from
  "../../../../../tools/lib/concept-facts-ground.mjs";
import { brandFrom } from "../../../../../tools/lib/social-own-order.mjs";
import { gateChat, ready } from "./intake-gate-kit";

const FILE = "the client gave their logo";
const TWO = new TextEncoder().encode('<svg xmlns="http://www.w3.org/'
  + '2000/svg" viewBox="0 0 40 10" width="400" height="100">'
  + '<rect width="20" height="10" fill="#0E3A53"/>'
  + '<rect x="20" width="20" height="10" fill="#C9A227"/></svg>');
const own = { kind: "existing", logo: { file: "logo.svg",
  from: "client-upload" }, colours: [], fonts: [], tone: [],
confirmedByClient: true };
const held = async (colours?: string[]) => ({ uploads: [{ name:
  "logo.svg", ref: "r1", ...(colours ? { colours } : {}) }] }) as never;

describe("their own logo and no brand", () => {
  it("is a problem while their file is on the logo line", async () => {
    const c = await gateChat();
    await c.say("Licence DED 4432. Permit 88.",
      ready({ licence: "DED 4432", permits: "Permit 88" }));
    const st = await c.record();
    const ref = st.floor["logoFiles"]!.file!;
    const on = { ...st, uploads: [{ name: "logo.svg", ref, read: true,
      summary: "", at: st.turns[0]!.at }] };
    const said = (s: any) => marketingChatProblems(s, true)
      .filter((p) => p.includes(FILE));
    expect(said({ ...on, brandSource: { kind: "none" } })).toHaveLength(1);
    expect(said({ ...on, uploads: [], brandSource: { kind: "none" } }))
      .toEqual([]);
  });

  it("takes the file's colours, and a concept and a post carry them",
    async () => {
      const read = marketingLogoColoured(await held(await logoColours(TWO,
        "svg")), own);
      const src = MarketingBrandSource.parse(read);
      const kept = marketingBrandKept(src)!;
      expect([...kept.colours].sort()).toEqual(["0E3A53", "C9A227"]);
      const concept = groundFacts({ id: "a", palette: ["#FF0000",
        "#00FF00"], logo: kept.logo }, kept,
      { marketingLogoForGround: () => kept.logo });
      expect(marketingConceptBrandProblems(concept, kept)).toEqual([]);
      const post = brandFrom("Bakery", (src as any).colours);
      expect(Object.values(post.colours).sort()).toEqual(expect
        .arrayContaining(["#0E3A53", "#C9A227"]));
    });

  it("never passes with no colour: the client is asked", async () => {
    const read = marketingLogoColoured(await held(), own);
    expect(marketingColourless(read)).toBe(true);
    expect(MarketingBrandSource.safeParse(read).success).toBe(false);
  });
});
