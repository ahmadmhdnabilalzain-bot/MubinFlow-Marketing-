// The help widget and the assisted path on the client's pages
// (LEDGER 4np). Planted faults, each seen failing then removed: the
// widget taken out of the client layout; the `offers` rule in
// `marketingOffersAssisted` always false; a complaint stored without
// being held for a person; the password written into the job view.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { prerender } from "react-dom/static";
import { marketingTicketsOf } from "@payroll/marketing/marketing";
import { jobAct, jobOf } from "../src/server/data/mine-job";
import { helpRaise } from "../src/server/data/help";
import { servedArabic } from "../src/i18n/arabic-gate";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";
import { payByEvent } from "./pay-by-event";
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
const PASS = "Hunter2-Zebra!pass";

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
      sent: "Sent", assisted: "More", failed: "No", card: "Card",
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
  it("a complaint is held for a person and tells the operator",
    async () => {
      const r = await ask({ kind: "complaint", words: "The logo is wrong",
        page: `/client/job/${w.job}` });
      expect(r.ok && r.value.offers).toBeNull();
      const t = await marketingTicketsOf(w.kit.ports.store, CLIENT, w.job);
      expect(t).toHaveLength(1);
      expect(t[0]).toMatchObject({ kind: "complaint", heldForPerson: true,
        words: "The logo is wrong", page: `/client/job/${w.job}`,
        step: "pay", state: "open" });
      const inbox = await w.kit.ports.notify.list(CLIENT,
        { kind: "operator" });
      expect(inbox.ok && inbox.items.some((i) =>
        i.refersTo.includes((t[0] as { id: string }).id))).toBe(true);
    });
  it("a stuck ticket before hosting does not offer the assisted path",
    async () => {
      const r = await ask({ kind: "stuck", words: "I cannot pay",
        page: `/client/job/${w.job}` });
      expect(r.ok && r.value.offers).toBeNull();
      const v = await jobOf(w.owner, CLIENT, w.job);
      expect(v.ok && v.value.paths.find((p) => p.id === "assisted")
        ?.available).toBe(false);
    });
  it("a stuck ticket at the hosting step offers the assisted path",
    async () => {
      await payByEvent(w.w, CLIENT, w.orderId);
      await jobAct(w.owner, CLIENT, w.job, "saveHosting", form({
        host: "godaddy", registrar: "GoDaddy", domain: "kestrel.example" }));
      const r = await ask({ kind: "stuck", words: "I am lost here",
        page: `/client/job/${w.job}` });
      expect(r.ok && r.value.offers).toBe("assisted-path");
      const v = await jobOf(w.owner, CLIENT, w.job);
      if (!v.ok) throw new Error(v.message);
      expect(v.value.paths.map((p) => p.id)).toEqual(
        ["grant", "guide", "assisted"]);
      expect(v.value.paths.find((p) => p.id === "assisted")?.available)
        .toBe(true);
    });
  it("a page outside the client's own is refused", async () => {
    const r = await ask({ kind: "stuck", words: "x", page: "/owner" });
    expect(r.ok).toBe(false);
    const empty = await ask({ kind: "stuck", words: "  ",
      page: "/client/plan" });
    expect(empty.ok).toBe(false);
  });
});

describe("the one-time form keeps the login out of every record", () => {
  it("is in no record or view, and the job page shows none of it",
    async () => {
      const k = await jobAct(w.owner, CLIENT, w.job, "keepLogin",
        form({ user: "baker@example.test", pass: PASS }));
      expect(k.ok).toBe(true);
      const v = await jobOf(w.owner, CLIENT, w.job);
      expect(JSON.stringify(v)).not.toContain(PASS);
      for (const c of ["job-grant", "job-history", "help-ticket",
        "job-dns-change"] as const) {
        expect(JSON.stringify(await w.kit.ports.store.list(CLIENT, c)))
          .not.toContain(PASS);
      }
      const member = await jobAct(w.member, CLIENT, w.job, "keepLogin",
        form({ user: "x@example.test", pass: PASS }));
      expect(member.ok).toBe(false);
    });
});

describe("the Arabic of the new parts needs its record (LEDGER 4me)",
  () => {
    it("shows Arabic with a passing record, English without", () => {
      const g = servedArabic(ar, en) as typeof ar;
      expect(g.me.help).toEqual(ar.me.help);
      expect(g.me.assisted).toEqual(ar.me.assisted);
      expect(ar.me.help.stuck).not.toBe(en.me.help.stuck);
      const none = servedArabic(ar, en, {}) as typeof ar;
      expect(none.me.help).toEqual(en.me.help);
      expect(none.me.assisted).toEqual(en.me.assisted);
    });
  });
