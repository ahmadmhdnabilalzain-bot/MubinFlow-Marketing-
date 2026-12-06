import { z } from "zod";
import { IsoDate, Lang, text } from "./primitives";
import { MarketingAgentId } from "./marketing-org";
import {
  MarketingClock,
  MarketingWeekday,
  MarketingMeasure,
  MarketingOwner,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Welcome = marketingSection({
  languages: z.array(z.strictObject({ who: text(1, 80), language: Lang }))
    .min(1),
  subject: text(1, 200),
  greeting: z.strictObject({ name: text(1, 80), title: text(1, 120) }),
  message: z.strictObject({
    whatHappensNext: marketingProse(400),
    whatWeNeed: marketingProse(500),
    by: IsoDate,
  }),
  setupWalkThrough: z.strictObject({
    date: IsoDate,
    time: MarketingClock,
    screenLink: text(1, 300),
  }),
  accessRequestList: z.strictObject({
    link: text(1, 300),
    reason: text(1, 300),
  }),
  clientBrings: z.array(MarketingOwner).min(1),
  contacts: z.strictObject({
    accountManager: MarketingOwner,
    onboardingAgent: MarketingOwner,
    escalation: MarketingOwner,
  }),
  wontAsk: z.array(text(1, 120)).min(1),
  arabic: z.strictObject({
    text: marketingProse(1200),
    gloss: marketingProse(1200),
  }).optional(),
});

const Agenda = marketingSection({
  duration: MarketingMeasure,
  attendees: z.array(MarketingOwner).min(1),
  items: marketingTable(z.strictObject({
    minutes: MarketingMeasure,
    item: text(1, 400),
    decision: text(1, 400),
  }), { min: 1 }),
  preReads: z.strictObject({ what: text(1, 300), sentOn: IsoDate }),
  parked: marketingTable(z.strictObject({
    item: text(1, 200),
    owner: MarketingOwner,
  })),
});

const Setup = marketingSection({
  workspaceName: text(1, 80),
  folderTree: text(1, 200),
  namingConvention: text(1, 200),
  dashboardRequests: marketingTable(z.strictObject({
    dashboard: text(1, 300),
    owner: MarketingAgentId,
    date: IsoDate,
  })),
  channels: z.array(text(1, 400)).min(1),
  approvalRules: z.strictObject({
    approvers: marketingTable(z.strictObject({
      approver: MarketingOwner,
      approves: text(1, 200),
    }), { min: 1 }),
    turnaroundWorkingDays: z.number().int().min(1),
    silenceMeans: text(1, 200),
  }),
});

const Row = z.strictObject({
  direction: z.enum(["agency-to-client", "client-to-agency"]),
  channel: z.enum(["email", "whatsapp", "phone", "any"]),
  urgency: z.enum(["normal", "urgent"]),
  responseTime: MarketingMeasure,
  coverHours: z.strictObject({
    firstDay: MarketingWeekday,
    lastDay: MarketingWeekday,
    from: MarketingClock,
    to: MarketingClock,
  }),
});

const ResponseTimes = marketingSection({
  responses: marketingTable(Row, { min: 1 }),
  clientHours: z.strictObject({
    workingDays: text(1, 120),
    hours: text(1, 120),
    fridayHours: text(1, 120),
  }),
});

const Milestone = z.strictObject({
  milestone: text(1, 200),
  owner: MarketingOwner,
  dependsOn: text(1, 200),
  date: IsoDate,
  fixed: z.boolean(),
});

const FirstDays = z.strictObject({
  days: text(1, 60),
  output: marketingProse(500),
  owner: MarketingOwner,
});

/** The body of an onboarding pack, one key per template part. */
export const MarketingOnboardingPackBody = z.strictObject({
  partAWelcomeMessage: Welcome,
  partBSetupWalkThrough: Agenda,
  partCProjectSetup: Setup,
  partDAgreedResponseTimes: ResponseTimes,
  partEOnboardingTimeline: marketingTable(Milestone, { min: 1 }),
  partFFirst14Days: marketingTable(FirstDays, { min: 1 }),
});
export type MarketingOnboardingPackBody =
  z.infer<typeof MarketingOnboardingPackBody>;

/** The whole onboarding pack: frame and body. */
export const MarketingOnboardingPack =
  marketingArtifact("onboarding-pack", MarketingOnboardingPackBody);
export type MarketingOnboardingPack =
  z.infer<typeof MarketingOnboardingPack>;

/** Template heading -> body key. */
export const MARKETING_ONBOARDING_PACK_SECTIONS = {
  "Part A. Welcome message": "partAWelcomeMessage",
  "Part B. Set-up walk-through": "partBSetupWalkThrough",
  "Part C. Project setup": "partCProjectSetup",
  "Part D. Agreed response times": "partDAgreedResponseTimes",
  "Part E. Onboarding timeline": "partEOnboardingTimeline",
  "Part F. First 14 days": "partFFirst14Days",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_ONBOARDING_PACK_HEADER = [] as const;
