// What a client reads is rendered and searched: each option shows its
// total, and nothing states how many agents or runs made the work, what
// it cost the agency or the time the machines took (`LEDGER.md` 4bn,
// 4bo). The operator's pages are not here: they keep those figures.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { marketingProcessFigureIn } from "@payroll/contract";
import en from "../src/messages/en.json";
import ar from "../src/messages/ar.json";

let lang: "en" | "ar" = "en";
vi.mock("next-intl/server", () => ({
  getLocale: async () => lang,
  getTranslations: async (ns: string) => (key: string,
    v: Record<string, string | number> = {}) => {
    const root: any = lang === "en" ? en : ar;
    const at = `${ns}.${key}`.split(".").reduce((o: any, k) => o?.[k],
      root);
    return String(at ?? `${ns}.${key}`).replace(/\{(\w+)\}/g,
      (_m, n) => String(v[n] ?? ""));
  },
}));
vi.mock("../src/app/client/actions", () => ({ decideDocument: vi.fn() }));
vi.mock("../src/lib/line-text", () => ({
  lineNamer: async () => (d: string) => d }));

const tier = (name: "lean" | "standard" | "ambitious", total?: string) => ({
  tier: name, monthlyContent: "400.00", monthlyBoosting: "100.00",
  leavesOut: [], plan: [{ platform: "instagram", kind: "image",
    perWeek: 2 }], ...(total === undefined ? {} : { totalMonthly: total,
    categories: [{ presents: "picture-post", monthlyCount: 8,
      total: "400.00" }, { presents: "reel", lengthSeconds: 15,
      monthlyCount: 4, total: "300.00" }] }) });

async function page(Component: (p: any) => Promise<unknown>, props: object) {
  return renderToStaticMarkup(await Component(props) as never);
}

describe("the client's proposal screens", () => {
  it("show each option's total and each category's total", async () => {
    const { Tiers } = await import("../src/components/client/tiers");
    const html = await page(Tiers, { tiers: [tier("lean", "500.00"),
      tier("standard", "800.00")], priced: [],
    d: { artifact: "agency-recommendation", version: 1 } });
    expect(html).toContain('data-testid="total-lean"');
    expect(html).toContain("Total for the month");
    expect(html).toContain("8 pictures");
    expect(html).toContain("4 reels of 15 seconds");
    expect(html).toContain("500");
  });
  it("say nothing of agents, runs, cost to make or machine time",
    async () => {
      const { Tiers } = await import("../src/components/client/tiers");
      const { Proposal } = await import(
        "../src/components/client/proposal");
      const html = await page(Tiers, { tiers: [tier("lean", "500.00")],
        priced: [], d: { artifact: "agency-recommendation", version: 1 } })
        + await page(Proposal, { p: { opportunity: "Grow the cafe.",
          costingYou: [{ problem: "Slow replies", worth: "Worth fixing" },
            { problem: "Few posts", worth: "Worth fixing" },
            { problem: "No offers", worth: "Worth fixing" }],
          firstDays: { days30: "a", days60: "b", days90: "c" },
          needFromYou: "Your photos.", nextStep: { step: "Choose",
            date: "2026-12-20" } } });
      const text = html.replace(/<[^>]+>/g, " ");
      expect(marketingProcessFigureIn(text)).toBeNull();
      expect(/\bagents?\b|\bruns?\b|machine/i.test(text)).toBe(false);
    });
  it("carry no such statement in any message a client reads", () => {
    for (const root of [en, ar] as const) {
      for (const ns of ["me", "signup", "client", "standing",
        "unsubscribe", "refusal"] as const) {
        const hits: string[] = [];
        const walk = (o: unknown, at: string) => {
          if (typeof o === "string") {
            if (marketingProcessFigureIn(o)) hits.push(`${at}: ${o}`);
          } else if (o && typeof o === "object") {
            for (const [k, v] of Object.entries(o)) walk(v, `${at}.${k}`);
          }
        };
        walk((root as any)[ns], ns);
        expect(hits, ns).toEqual([]);
      }
    }
  });
});
