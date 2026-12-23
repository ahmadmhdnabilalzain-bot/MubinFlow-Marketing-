// The checks a build passed, read from its pre-launch check report
// and its own list of tests. Only passes are listed, in plain words;
// a report that did not pass lists nothing.
export const QUALITY = ["devices", "arabic", "forms", "speed", "links",
  "mail", "access"] as const;
export type Quality = (typeof QUALITY)[number];

type Row = { result: string };
type Count = { value: number };
export type QaBody = {
  result: { verdict: string; blocker: number };
  devicesAndBrowsers: Row[];
  linksAndButtons: { linksChecked: Count; brokenFound: Count;
    tel: Row; whatsapp: Row };
  forms: Row[];
  speed: { lcp: Count & { unit: string };
    lcpTarget: Count & { unit: string } };
  accessibility: { keyboard: string; zoom200: string;
    screenReader: Row };
  languageAndDirection: Record<string, unknown>;
  defects: { severity: string; status: string }[];
};
export type BuildBody = { buildAndTests: { checks: {
  check: string; result: string }[] } };

const ok = (r: string) => r === "pass";
const KEYWORDS: [Quality, RegExp][] = [
  ["arabic", /arabic|rtl|right-to-left|font/i],
  ["forms", /form|contact|send/i],
  ["speed", /speed|lcp|load/i],
  ["links", /link/i],
  ["mail", /mail|spf|dkim|dmarc|record/i],
];

/** Whether the report passed: no open blocker and a passing verdict. */
export const qaPassed = (q: QaBody): boolean =>
  (q.result.verdict === "pass"
    || q.result.verdict === "pass-with-accepted-defects")
  && q.result.blocker === 0
  && !q.defects.some((d) => d.severity === "blocker"
    && d.status === "open");

function fromReport(q: QaBody): Quality[] {
  const out: Quality[] = [];
  const l = q.linksAndButtons;
  if (q.devicesAndBrowsers.length > 0
    && q.devicesAndBrowsers.every((d) => ok(d.result))) {
    out.push("devices");
    if (q.languageAndDirection["arabicLayout"]) out.push("arabic");
  }
  if (q.forms.length > 0
    && !q.forms.some((f) => /fail/i.test(f.result))) out.push("forms");
  if (q.speed.lcp.unit === q.speed.lcpTarget.unit
    && q.speed.lcp.value <= q.speed.lcpTarget.value) out.push("speed");
  if (l.linksChecked.value > 0 && l.brokenFound.value === 0
    && ok(l.tel.result) && ok(l.whatsapp.result)) out.push("links");
  const a = q.accessibility;
  if (ok(a.keyboard) && ok(a.zoom200) && ok(a.screenReader.result)) {
    out.push("access");
  }
  return out;
}

function fromBuild(b: BuildBody | null): Quality[] {
  const out: Quality[] = [];
  for (const c of b?.buildAndTests.checks ?? []) {
    if (!ok(c.result)) continue;
    for (const [k, re] of KEYWORDS) if (re.test(c.check)) out.push(k);
  }
  return out;
}

/** The checks to show, in a fixed order; null when none, so the page
 * hides the card. */
export function qualityOf(q: QaBody | null, b: BuildBody | null):
Quality[] | null {
  if (!q || !qaPassed(q)) return null;
  const have = new Set([...fromReport(q), ...fromBuild(b)]);
  const list = QUALITY.filter((k) => have.has(k));
  return list.length > 0 ? list : null;
}
