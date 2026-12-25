// The help widget on the client's pages (LEDGER 4np). Planted faults,
// each seen failing then removed: the widget taken out of the client
// layout; a complaint filed without a support entry for a senior agent.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { prerender } from "react-dom/static";
import { marketingTicketsOf } from "@payroll/marketing/marketing";
import { helpRaise } from "../src/server/data/help";
import { servedArabic } from "../src/i18n/arabic-gate";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";
import { CLIENT, jobWorld } from "./job-world";

vi.mock("next/navigation", () => ({ usePathname: () => "/client/plan",
  useSearchParams: () => new URLSearchParams("help=sent"),
  useRouter: () => ({ refresh: () => undefined }) }));
vi.mock("../src/app/client/actions", () => ({ sendHelp: () => undefined }));

type W = Awaited<ReturnType<typeof jobWorld>>;
let w: W;
beforeAll(async () => { w = await jobWorld(); }, 120_000);
afterAll(async () => { await w?.kit.close(); });
const form = (o: Record<string, string>) => {
  const f = new FormData();
  for (const [k, v] of Object.entries(o)) f.set(k, v);
  return f;
};
const SRC = join(import.meta.dirname, "..", "src");
const files = (dir: string): string[] => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? files(p) : [p];
});
const ask = (o: Record<string, string>) => helpRaise(w.owner, CLIENT,
  form({ lang: "en", ...o }));

describe("the help widget is on every client page", () => {
  const client = files(join(SRC, "app", "client"));
  it("the client layout holds it, and no page sits outside that layout",
    () => {
      const layouts = client.filter((f) => f.endsWith("layout.tsx"));
      expect(layouts).toEqual([join(SRC, "app", "client", "layout.tsx")]);
      expect(readFileSync(layouts[0] as string, "utf8"))
        .toContain("<HelpWidget");
      const pages = client.filter((f) => f.endsWith("page.tsx"));
      expect(pages.length).toBeGreaterThan(8);
      expect(pages.every((p) => !/\/\([^/]+\)\//.test(p))).toBe(true);
    });
  it("shows both asks, in a form that opens a ticket", async () => {
    const { HelpWidget } = await import(
      "../src/components/client/help-widget");
    const labels = { open: "Need help?", title: "Help", stuck: "I'm stuck",
      complaint: "Raise a complaint", words: "Words", send: "Send",
      sent: "Sent", failed: "No", card: "Card",
      lang: "en" as const };
    const { prelude } = await prerender(HelpWidget({ labels }));
    const html = await new Response(prelude).text();
    expect(html).toContain('data-testid="help-stuck"');
    expect(html).toContain('data-testid="help-complaint"');
    expect(html).toContain('name="page" value="/client/plan"');
    expect(html).toContain("I&#x27;m stuck");
    expect(html).toContain("Raise a complaint");
  });
});

describe("a ticket is opened on the job with page, step and words", () => {
  it("a complaint goes to a senior agent, never to a person",
    async () => {
      const r = await ask({ kind: "complaint", words: "The logo is wrong",
        page: `/client/job/${w.job}` });
      expect(r.ok).toBe(true);
      const t = await marketingTicketsOf(w.kit.ports.store, CLIENT, w.job);
      expect(t).toHaveLength(1);
      expect(t[0]).toMatchObject({ kind: "complaint",
        words: "The logo is wrong", page: `/client/job/${w.job}`,
        step: "pay", state: "open" });
      const e = await w.kit.ports.store.list(CLIENT, "support-entry");
      expect(e.ok && e.records.map((x) => x.record)).toContainEqual(
        expect.objectContaining({ topic: "complaint",
          seat: "account-manager", escalatesTo: "managing-director",
          message: "The logo is wrong", state: "open" }));
    });
  it("a stuck ticket is opened and filed for an answer", async () => {
    const r = await ask({ kind: "stuck", words: "I cannot pay",
      page: "/client/plan" });
    expect(r.ok).toBe(true);
    const all = await w.kit.ports.store.list(CLIENT, "help-ticket");
    expect(all.ok && all.records.map((x) => x.record)).toContainEqual(
      expect.objectContaining({ kind: "stuck" }));
    const e = await w.kit.ports.store.list(CLIENT, "support-entry");
    expect(e.ok && e.records.map((x) => x.record)).toContainEqual(
      expect.objectContaining({ topic: "other", message: "I cannot pay" }));
  });
  it("a page outside the client's own is refused", async () => {
    const r = await ask({ kind: "stuck", words: "x", page: "/owner" });
    expect(r.ok).toBe(false);
    const empty = await ask({ kind: "stuck", words: "  ",
      page: "/client/plan" });
    expect(empty.ok).toBe(false);
  });
});

describe("the Arabic of the new parts needs its record (LEDGER 4me)",
  () => {
    it("shows Arabic with a passing record, English without", () => {
      const g = servedArabic(ar, en) as typeof ar;
      expect(g.me.help).toEqual(ar.me.help);
      expect(ar.me.help.stuck).not.toBe(en.me.help.stuck);
      const none = servedArabic(ar, en, {}) as typeof ar;
      expect(none.me.help).toEqual(en.me.help);
    });
  });
