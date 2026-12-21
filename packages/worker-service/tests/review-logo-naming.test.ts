// Review of the naming step: whatever shape a model's draft has, the
// step holds with a message; it never throws a TypeError out of the
// order's run.
import { describe, expect, it } from "vitest";
import { namingBriefOf, namingProblems, runNaming, type NamingAgent }
  from "../src";

const brief = namingBriefOf({ client: "c", order: "o", opened: "t",
  regulated: false, business: "Sidra", intake: { name: "Sidra",
    feelings: "warm", uses: "sign", naming: "a name for a tea house" } })!;

const names = (over: object) => Array.from({ length: 10 }, (_v, i) => ({
  en: `Name ${i}`, ar: "اسم", why: { en: "why", ar: "سبب" }, ...over }));
const draft = (d: object): NamingAgent => async () => d as never;

describe("a malformed naming draft holds the step", () => {
  const good = { positioning: { en: "p", ar: "موقع" } };
  it("a name without its reason", async () => {
    const r = await runNaming(draft({ ...good, names: names(
      { why: undefined }) }), brief);
    expect(r.ok).toBe(false);
  });
  it("a name that is not text", async () => {
    const r = await runNaming(draft({ ...good, names: names({ en: 7 }) }),
      brief);
    expect(r.ok).toBe(false);
  });
  it("an empty entry in the list", async () => {
    const list = names({}); list[3] = null as never;
    const r = await runNaming(draft({ ...good, names: list }), brief);
    expect(r.ok).toBe(false);
  });
  it("positioning that is not words", async () => {
    const r = await runNaming(draft({ positioning: { en: 4, ar: [] },
      names: names({}) }), brief);
    expect(r.ok).toBe(false);
  });
});

describe("the claim bar lets ordinary words through (b)", () => {
  const draftWith = (line: string) => ({ positioning: { en: line,
    ar: "موقع" }, names: names({}) });
  const held = (line: string) => namingProblems(draftWith(line) as never,
    brief).some((p) => p.startsWith("domain, registration or price"));
  it("passes plain use of registered, available, domain, trademark", () => {
    for (const line of [
      "Warm and welcoming, like a registered nurse who knows you by name",
      "The names are available in English and Arabic",
      "Built on domain expertise in tea",
      "Chosen with trademark law in mind, checked by your own adviser",
      "A name taken from the date palm tree",
      "Free of clutter, easy to say"]) expect(held(line)).toBe(false);
  });
  it("bars claims of legal status, availability and price", () => {
    for (const line of [
      "A registered trademark for the tea house",
      "The name is registered in the UAE",
      "Sidra is available as a .ae domain",
      "The domain is free to take today",
      "sidra.com is yours",
      "A free name, nobody holds it",
      "It will cost AED 500"]) expect(held(line)).toBe(true);
  });
});
