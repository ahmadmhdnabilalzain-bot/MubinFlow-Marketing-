// LEDGER 4re: where payment is asked. The step tells the client that
// payment opens the design work, shows the pay button only once the
// brief is confirmed and a price is set, and says why it waits else.
import { readFileSync } from "node:fs";
import { prerender } from "react-dom/static";
import { describe, expect, it, vi } from "vitest";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";

let lang: "en" | "ar" = "en";
vi.mock("next-intl/server", () => ({
  getLocale: async () => lang,
  getTranslations: async (ns: string) => {
    const m = ns.split(".").reduce((o, k) => o[k],
      (lang === "en" ? en : ar) as any) as Record<string, string>;
    const t = (k: string) => m[k]!;
    t.has = (k: string) => k in m;
    return t;
  } }));
import { PayStep } from "../src/components/signup/pay-step";

const html = async (waiting: string | null) => {
  const el = await PayStep({ client: "c-1", order: "o-1", waiting,
    action: async () => {} });
  const { prelude } = await prerender(el);
  return new Response(prelude).text();
};

describe("the payment step", () => {
  it.each(["en", "ar"] as const)("%s: says payment opens the work, "
    + "shows the button only when it may be asked", async (l) => {
    lang = l;
    const m = (l === "en" ? en : ar).payFirst;
    const ready = await html(null);
    expect(ready).toContain(m.title);
    expect(ready).toContain(m.opens);
    expect(ready).toContain("<button");
    expect(ready).toContain(m.action);
<<<<<<< HEAD
    for (const code of ["list-not-complete", "form-not-filled", "payments-off",
||||||| merged common ancestors
    for (const code of ["brief-not-confirmed", "payments-off",
=======
    for (const code of ["list-not-complete", "payments-off",
>>>>>>> origin/claude/w-fourth-join
      "no-price"] as const) {
      const waiting = await html(code);
      expect(waiting, code).not.toContain("<button");
      expect(waiting, code).not.toContain("<form");
      const owed = ["list-not-complete", "form-not-filled"];
      expect(waiting, code).toContain(owed.includes(code)
        ? (l === "en" ? en : ar).signup.checkoutHeld.listNotComplete
        : m[code as "payments-off"]);
      expect(waiting, code).toContain("Work starts as soon as you pay.");
      expect(waiting, code).toContain(`data-code="${code}"`);
    }
  });
  it.each([["en", "paid-social", "social-campaigns", "logo"],
    ["ar", "website", "website", "logo"],
    ["en", "search-optimisation", "seo-geo", "website"]] as const)(
    "%s %s: a waiting order says why, with both ways on",
    async (l, service, own, make) => {
      lang = l;
      const el = await PayStep({ client: "c-1", order: "o-1",
        waiting: "order-waits", missing: "Your order needs X.", service,
        action: async () => {} });
      const out = await new Response((await prerender(el)).prelude).text();
      expect(out).toContain("Your order needs X.");
      expect(out).not.toContain((l === "en" ? en : ar).payFirst[
        "payments-off"]);
      expect(out).toContain(`href="/client/chat?service=${own}"`);
      expect(out).toContain(`href="/client/chat?service=${make}"`);
      expect(out).not.toContain("<button");
    });
  it("the checkout page asks only through the step, on the pay state",
    () => {
      const page = readFileSync("src/app/checkout/[client]/page.tsx",
        "utf8");
      expect(page).toContain("waiting={paying.ok ? null : paying.code}");
      expect(page).toContain("w.flow.payState(client, order.id)");
      expect(page).not.toMatch(/<form action=\{startPayment\}/);
    });
});
