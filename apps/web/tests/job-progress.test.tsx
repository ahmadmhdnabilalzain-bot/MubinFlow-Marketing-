import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ar from "../src/messages/ar.json";
import en from "../src/messages/en.json";
import { qaPassed, qualityOf, type QaBody } from "../src/lib/job-quality";
import {
  expectedOn, stageOf, stagingOf, stagingPage, timelineOf,
  type StageFacts,
} from "../src/lib/job-stage";

let locale: "en" | "ar" = "en";
vi.mock("next-intl/server", () => ({
  getLocale: async () => locale,
  getTranslations: async (ns: string) => {
    const tree: unknown = locale === "ar" ? ar : en;
    const walk = (o: unknown, path: string) => path.split(".").reduce(
      (x, k) => (x as Record<string, unknown>)[k], o);
    const at = walk(tree, ns);
    return (key: string, vars: Record<string, string> = {}) => {
      const v = walk(at, key) as string;
      return v.replace(/\{(\w+)\}/g, (_m, n) => vars[n] ?? "");
    };
  },
}));
import { JobProgress } from "../src/components/client/job-progress";
import { JobQuality } from "../src/components/client/job-quality";

const F: StageFacts = { paid: true, documentsIn: true, built: false,
  checked: false, live: false };
const at = (f: Partial<StageFacts>) => stageOf({ ...F, ...f });

describe("the stage comes from what the job holds", () => {
  it("is the first stage until the order is paid", () => {
    expect(at({ paid: false, documentsIn: false })).toBe("paid");
  });
  it("walks designing, building, checking, ready, live", () => {
    expect(at({ documentsIn: false })).toBe("designing");
    expect(at({})).toBe("building");
    expect(at({ built: true })).toBe("checking");
    expect(at({ built: true, checked: true })).toBe("ready");
    expect(at({ built: true, checked: true, live: true })).toBe("live");
  });
  it("does not call a build ready before its check passed", () => {
    expect(at({ built: true, checked: false })).toBe("checking");
    expect(at({ built: false, checked: true })).toBe("building");
  });
  it("marks the past done, one current, the rest next", () => {
    const rows = timelineOf({ ...F, built: true });
    expect(rows.map((r) => r.state)).toEqual(["done", "done", "done",
      "current", "next", "next"]);
    expect(timelineOf({ ...F, paid: false }).map((r) => r.state)[0])
      .toBe("current");
    expect(timelineOf({ ...F, built: true, checked: true, live: true })
      .every((r) => r.state === "done")).toBe(true);
  });
  it("gives the expected day only while the job is not live", () => {
    expect(expectedOn({ end: "2027-02-01" }, F)).toBe("2027-02-01");
    expect(expectedOn({ end: "2027-02-01" }, { ...F, live: true }))
      .toBeNull();
    expect(expectedOn(undefined, F)).toBeNull();
  });
});

describe("the private link", () => {
  const round = { stagingUrl: "https://staging.zahra.example/x (password)",
    pages: [{ path: "/contact/", lang: "en" }, { path: "/", lang: "en" },
      { path: "/ar/", lang: "ar" }] };
  it("keeps the address, drops the note and picks a page per language",
    () => {
      const s = stagingOf(round);
      expect(s?.url).toBe("https://staging.zahra.example");
      expect(stagingPage(s!, "en")).toBe("https://staging.zahra.example/");
      expect(stagingPage(s!, "ar")).toBe(
        "https://staging.zahra.example/ar/");
    });
  it("is null with no web address", () => {
    expect(stagingOf(null)).toBeNull();
    expect(stagingOf({ ...round, stagingUrl: "javascript:alert(1)" }))
      .toBeNull();
    expect(stagingOf({ ...round, stagingUrl: "pending" })).toBeNull();
  });
});

const row = (result = "pass") => ({ result });
const QA: QaBody = { result: { verdict: "pass", blocker: 0 },
  devicesAndBrowsers: [row(), row()],
  linksAndButtons: { linksChecked: { value: 40 }, brokenFound: { value: 0 },
    tel: row(), whatsapp: row() },
  forms: [row("pass"), row("rejected")],
  speed: { lcp: { value: 1.8, unit: "s" },
    lcpTarget: { value: 2.5, unit: "s" } },
  accessibility: { keyboard: "pass", zoom200: "pass",
    screenReader: row() },
  languageAndDirection: { arabicLayout: "right to left, checked" },
  defects: [] };

describe("the quality check", () => {
  it("lists what passed, in a fixed order", () => {
    expect(qualityOf(QA, null)).toEqual(["devices", "arabic", "forms",
      "speed", "links", "access"]);
  });
  it("adds the checks of the build itself", () => {
    const b = { buildAndTests: { checks: [
      { check: "SPF and DKIM records", result: "pass" },
      { check: "Contact form delivers", result: "fail" }] } };
    expect(qualityOf(QA, b)).toContain("mail");
  });
  it("drops a check that failed and hides the card with no pass", () => {
    const slow = { ...QA, speed: { lcp: { value: 4, unit: "s" },
      lcpTarget: { value: 2.5, unit: "s" } } };
    expect(qualityOf(slow, null)).not.toContain("speed");
    expect(qualityOf(null, null)).toBeNull();
    expect(qualityOf({ ...QA, result: { verdict: "fail", blocker: 2 } },
      null)).toBeNull();
    expect(qaPassed({ ...QA, defects: [{ severity: "blocker",
      status: "open" }] })).toBe(false);
  });
});

describe.each(["en", "ar"] as const)("the page parts in %s", (l) => {
  beforeEach(() => { locale = l; });
  it("shows six stages, one current, with the expected day", async () => {
    const html = renderToStaticMarkup(await JobProgress({
      rows: timelineOf({ ...F, built: true }), expected: "2027-02-01",
      paid: true }));
    expect(html.match(/data-testid="stage"/g)).toHaveLength(6);
    expect(html.match(/aria-current="step"/g)).toHaveLength(1);
    expect(html).toContain(l === "ar" ? "الفحص" : "Checking");
    expect(html).toContain('data-testid="expected"');
    expect(html).not.toMatch(/\{|undefined|LEDGER/);
  });
  it("shows the quality card, and nothing with no checks", async () => {
    const html = renderToStaticMarkup(await JobQuality({
      checks: ["devices", "links"] }));
    expect(html.match(/data-testid="check"/g)).toHaveLength(2);
    expect(html).toContain(l === "ar" ? "فحص الجودة" : "Quality check");
    expect(await JobQuality({ checks: null })).toBeNull();
  });
  it("words never carry the word AI or a rule number", () => {
    const tree = JSON.stringify((l === "ar" ? ar : en).me.jobProgress);
    expect(tree).not.toMatch(/\bAI\b|LEDGER|\b4[a-z]{2}\b/);
  });
});
