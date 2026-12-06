import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingOwner,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import {
  MarketingCheckResult,
  MarketingLooseMeasure,
} from "./marketing-fields-b6b";
import { marketingArtifact } from "./marketing-envelope";

const Known = (max: number) => marketingKnown(marketingProse(max));
const Evidence = marketingKnown(text(1, 300));

const Scope = marketingSection({
  urls: z.array(text(1, 200)).min(1),
  environment: z.enum(["staging", "live"]),
  date: IsoDate,
  tester: MarketingOwner,
  notTested: marketingProse(500),
});

const Count = z.number().int().min(0);

const Result = marketingSection({
  verdict: z.enum(["pass", "pass-with-accepted-defects", "fail"]),
  blocker: Count,
  major: Count,
  minor: Count,
});

const Device = z.strictObject({
  device: text(1, 120),
  browser: text(1, 80),
  widthPx: z.number().int().min(200),
  result: MarketingCheckResult,
  evidence: Evidence,
});

const Links = marketingSection({
  crawled: Count,
  broken: marketingProse(500),
  whatsapp: marketingProse(500),
  tel: Known(500),
});

const FormCase = z.strictObject({
  case: text(1, 200),
  result: MarketingCheckResult,
  crmRecordSeen: marketingKnown(z.boolean()),
  notificationSeconds: marketingKnown(z.number().min(0)),
});

const EventTest = z.strictObject({
  event: text(1, 60),
  previewCount: Count,
  debugView: MarketingCheckResult,
  platformHelper: MarketingCheckResult,
  consentDenied: MarketingCheckResult,
  reload: marketingKnown(MarketingCheckResult),
});

const Tracking = marketingSection({
  events: marketingTable(EventTest, { min: 1 }),
  tools: Known(300),
  testTrafficExcluded: Known(300),
});

const Speed = marketingSection({
  method: text(1, 200),
  lcp: MarketingLooseMeasure,
  interaction: marketingKnown(MarketingLooseMeasure),
  cls: z.number().min(0),
  weight: MarketingLooseMeasure,
  requests: Count,
  budget: MarketingLooseMeasure,
  fieldStatus: Known(300),
});

const Accessibility = marketingSection({
  automated: marketingProse(800),
  keyboard: MarketingCheckResult,
  zoom200: MarketingCheckResult,
  screenReader: marketingKnown(MarketingCheckResult),
});

const Language = marketingSection({
  arabicLayout: Known(500),
  englishLayout: Known(500),
  languageSwitch: Known(500),
  mixedDirection: Known(500),
});

const Search = marketingSection({
  title: Known(300),
  description: Known(300),
  canonical: Known(300),
  robots: Known(300),
  hreflang: Known(300),
  schema: Known(300),
  redirects: Known(300),
});

const Security = marketingSection({
  https: Known(300),
  headers: Known(300),
  cookiesAfterReject: Known(300),
  scriptsRegister: Known(300),
  secrets: Known(300),
});

const Content = marketingSection({
  price: Known(500),
  offer: Known(500),
  phone: Known(300),
  address: Known(300),
  claims: Known(500),
});

const Rollback = marketingSection({
  restorePoint: marketingProse(300),
  steps: marketingProse(500),
  minutes: z.number().min(0),
  tested: z.boolean(),
});

const Defect = z.strictObject({
  id: text(1, 20),
  severity: z.enum(["blocker", "major", "minor"]),
  where: text(1, 200),
  evidence: text(1, 300),
  owner: MarketingOwner,
  status: z.enum(["open", "fixed", "accepted"]),
});

/** The body of the pre-launch QA report, one key per template section. */
export const MarketingQaReportBody = z.strictObject({
  scope: Scope,
  result: Result,
  devicesAndBrowsers: marketingTable(Device, { min: 1 }),
  linksAndButtons: Links,
  forms: marketingTable(FormCase, { min: 1 }),
  tracking: Tracking,
  speed: Speed,
  accessibility: Accessibility,
  languageAndDirection: Language,
  searchBasics: Search,
  securityAndPrivacy: Security,
  contentMatch: Content,
  rollback: Rollback,
  defects: marketingTable(Defect),
  automatedUxChecks: marketingSection({
    runDate: IsoDate,
    report: marketingProse(800),
  }),
}).superRefine((b, ctx) => {
  for (const sev of ["blocker", "major", "minor"] as const) {
    const n = b.defects.filter((d) => d.severity === sev).length;
    if (b.result[sev] !== n) {
      ctx.addIssue({
        code: "custom",
        path: ["result", sev],
        message: `the defects table lists ${n} ${sev} defects`,
      });
    }
  }
});
export type MarketingQaReportBody = z.infer<typeof MarketingQaReportBody>;

/** The whole pre-launch QA report: frame and body. */
export const MarketingQaReport =
  marketingArtifact("qa-report", MarketingQaReportBody);
export type MarketingQaReport = z.infer<typeof MarketingQaReport>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_QA_REPORT_SECTIONS = {
  "Scope": "scope",
  "Result": "result",
  "Devices and browsers": "devicesAndBrowsers",
  "Links and buttons": "linksAndButtons",
  "Forms": "forms",
  "Tracking": "tracking",
  "Speed": "speed",
  "Accessibility": "accessibility",
  "Language and direction": "languageAndDirection",
  "Search basics": "searchBasics",
  "Security and privacy": "securityAndPrivacy",
  "Content match": "contentMatch",
  "Rollback": "rollback",
  "Defects": "defects",
  "Automated UX checks": "automatedUxChecks",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_QA_REPORT_HEADER = [] as const;
