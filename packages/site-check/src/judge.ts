// The site judge's accessibility sweep and keyboard walk, run on the
// page and turned into checks: one for the keyboard, one for the page's
// own accessibility, one for reduced motion. Each fails if any of its
// items does.
import { a11yWalk, type A11yCheck } from "@payroll/marketing-site-judge";
import type { Browser, BrowserContext, Page } from "playwright-core";
import { A11Y_NEVER, KEYBOARD_IDS, neverOf } from "./never";
import type { CheckItem } from "./types";

export type Walk = (o: { url: string; phone: boolean;
  locale: "en" | "ar"; browser: Browser; prepare: (c: BrowserContext,
    p: Page) => Promise<void> }) => Promise<A11yCheck[]>;

/** The real walk: one go-step task, so the sweep and the Tab walk
 * run on the page. The caller's browser carries the wire guard. */
export const walk: Walk = async (o) => (await a11yWalk({ url: o.url,
  task: [{ go: o.url }], phone: o.phone, locale: o.locale,
  browser: o.browser, allow: null, prepare: o.prepare })).checks;

const groupOf = (id: string): "keyboard" | "a11y" | "reduced motion" =>
  KEYBOARD_IDS.has(id) ? "keyboard"
    : id === "reduced-motion" ? "reduced motion" : "a11y";

function line(c: A11yCheck, tag: string): string {
  return `${tag}: ${c.element}: ${c.note}`.slice(0, 160);
}

/** Groups the walks' checks; `tags` names each walk ("desktop"). */
export function itemsOf(walks: readonly { tag: string;
  checks: readonly A11yCheck[] }[]): CheckItem[] {
  const order = ["keyboard", "a11y", "reduced motion"] as const;
  return order.flatMap((id) => {
    const all = walks.flatMap((w) => w.checks
      .filter((c) => groupOf(c.id) === id).map((c) => ({ c, tag: w.tag })));
    if (all.length === 0) return [];
    const bad = all.filter((x) => !x.c.ok);
    const at = walks.map((w) => w.tag).join(", ");
    const evidence = bad.length === 0
      ? `${all.length} checks at ${at}, none at fault`
      : `${bad.length} of ${all.length} fail: ${bad.slice(0, 4)
        .map((x) => line(x.c, x.tag)).join("; ")}`;
    return [{ id, status: bad.length === 0 ? "PASS" as const
      : "FAIL" as const, evidence: evidence.slice(0, 600),
    never: neverOf(A11Y_NEVER, id) }];
  });
}
