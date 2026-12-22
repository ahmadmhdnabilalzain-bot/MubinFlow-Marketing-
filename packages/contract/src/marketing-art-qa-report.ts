import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingCount,
  MarketingMeasure,
  MarketingOwner,
  marketingKnown,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { boundedText } from "./marketing-bounds";

const Line = marketingProse(500);
const Pass = z.enum(["pass", "fail"]);

const Scope = marketingSection({
  environment: z.enum(["staging", "live"]),
  date: IsoDate,
  tester: MarketingOwner,
  buildVersion: text(1, 200),
  urls: z.array(text(1, 200)).min(1),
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
  result: Pass,
  evidence: text(1, 300),
});

const Manual = z.strictObject({ what: text(1, 300), result: Pass });

const Links = marketingSection({
  linksChecked: MarketingCount,
  brokenFound: MarketingCount,
  tel: Manual,
  whatsapp: Manual,
});

const FormCase = z.strictObject({
  case: text(1, 120),
  result: text(1, 60),
  recordSeen: text(1, 120),
  seconds: z.number().min(0),
});

const EventTest = z.strictObject({
  event: text(1, 60),
  preview: text(1, 60),
  debugView: text(1, 60),
  platformHelper: text(1, 60),
  consentDenied: text(1, 60),
  reload: text(1, 60),
});

const Tracking = marketingSection({
  events: marketingTable(EventTest, { min: 1 }),
  toolsAndVersions: Line,
  testTrafficExcluded: Line,
  deduplication: marketingOrNotApplicable(Line),
});

const Speed = marketingSection({
  method: text(1, 200),
  date: IsoDate,
  lcp: MarketingMeasure,
  lcpTarget: MarketingMeasure,
  cls: z.number().min(0),
  requests: MarketingCount,
  interaction: z.strictObject({
    kind: z.enum(["inp", "total-blocking-time"]),
    value: MarketingMeasure,
  }),
  weight: MarketingMeasure,
  budget: MarketingMeasure,
  mainCauseAndFix: marketingOrNotApplicable(Line),
  fieldStatus: marketingKnown(Line),
});

const Accessibility = marketingSection({
  automatedToolAndResult: marketingProse(800),
  keyboard: Pass,
  zoom200: Pass,
  screenReader: z.strictObject({ reader: text(1, 120), result: Pass }),
  sixCommonCategories: marketingProse(500),
});

const Language = marketingSection({
  arabicLayout: Line,
  englishLayout: Line,
  languageSwitch: Line,
  mixedDirection: Line,
});

const Search = marketingSection({
  title: Line,
  description: Line,
  canonical: Line,
  robots: Line,
  hreflang: Line,
  schema: Line,
  redirects: marketingOrNotApplicable(Line),
  sitemap: Line,
});

const Security = marketingSection({
  httpsAndMixedContent: Line,
  headers: marketingKnown(Line),
  cookiesAfterReject: Line,
  scriptsRegister: Line,
  secretsCheck: Line,
});

const Content = marketingSection({
  price: Line,
  offer: Line,
  phone: Line,
  address: Line,
  claims: Line,
});

const Rollback = marketingSection({
  restorePointLocation: text(1, 200),
  rollbackSteps: marketingProse(500),
  rollbackTime: MarketingMeasure,
  tested: z.boolean(),
  testedWhere: z.enum(["staging", "live"]),
});

const Defect = z.strictObject({
  id: boundedText(1, 20, "id"),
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
