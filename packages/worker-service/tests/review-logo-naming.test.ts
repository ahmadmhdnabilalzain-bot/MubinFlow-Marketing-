// Review of the naming step: whatever shape a model's draft has, the
// step holds with a message; it never throws a TypeError out of the
// order's run.
import { describe, expect, it } from "vitest";
import { namingBriefOf, runNaming, type NamingAgent } from "../src";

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
