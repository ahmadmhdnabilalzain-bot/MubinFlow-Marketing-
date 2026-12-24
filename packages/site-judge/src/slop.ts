import type { Browser, Page } from "playwright-core";
import { DESK } from "../../contract/src/site-widths.mjs";
import { open } from "./browser";
import { pageUrl } from "./run";
import { SLOP_SCRIPT } from "./slop-page";
import type { Locale } from "./types";

/** What each tell costs, and why a reader should care. */
export const SLOP_RULES: Record<string, { cost: number; why: string }> = {
  "default-font": { cost: 10, why: "every template ships this stack" },
  "purple-blue-gradient": { cost: 15,
    why: "the colour a model reaches for when told nothing" },
  "gradient-text": { cost: 10, why: "a headline trick used by every "
    + "landing-page kit" },
  "centred-hero": { cost: 10,
    why: "centred headline, line, button: the default first screen" },
  "icon-card-grid": { cost: 15,
    why: "three cards with icons: the default feature section" },
  "glass-panel": { cost: 10, why: "blur and see-through panels, "
    + "used for want of a material" },
  "emoji-bullet": { cost: 10, why: "emoji stand in for real marks" },
  "side-stripe": { cost: 5, why: "the coloured edge on a card" },
  "eyebrow-pill": { cost: 5, why: "the rounded badge above the headline" },
  "purple-glow": { cost: 10, why: "a wide coloured glow for depth" },
};

export interface SlopFinding { id: string; saw: string; why: string;
  cost: number }
export interface SlopReport { page: string; locale: Locale;
  /** 100 means no tell seen; each finding takes off its cost. */
  score: number; findings: SlopFinding[] }

/** Turn what the page saw into a scored report. */
export function slopScore(raw: { id: string; saw: string }[]):
  { score: number; findings: SlopFinding[] } {
  const findings = raw.flatMap((r) => {
    const rule = SLOP_RULES[r.id];
    return rule ? [{ id: r.id, saw: r.saw, why: rule.why,
      cost: rule.cost }] : [];
  });
  const lost = findings.reduce((n, f) => n + f.cost, 0);
  return { score: Math.max(0, 100 - lost), findings };
}

/** Run the checks on a page that is already open. */
export async function slopOn(p: Page): Promise<ReturnType<typeof slopScore>> {
  return slopScore(await p.evaluate(SLOP_SCRIPT));
}

/** Load one page at desktop width and look for the generic AI look. */
export async function slopRun(b: Browser, base: string, page: string,
  l: Locale, o: { param: string; arPath?: string }): Promise<SlopReport> {
  const v = { name: "desktop" as const, width: DESK, height: 900,
    mobile: false };
  const op = await open(b, v, l, {});
  await op.page.goto(pageUrl(base, page, l, o));
  await op.page.waitForLoadState("load");
  await op.page.waitForTimeout(600);
  const r = await slopOn(op.page);
  await op.ctx.close();
  return { page, locale: l, ...r };
}

export function formatSlop(r: SlopReport): string {
  const head = `slop ${r.page} ${r.locale}: ${r.score}/100`;
  return [head, ...r.findings.map((f) => `  - ${f.id}: ${f.saw}`)]
    .join("\n");
}
