import { z } from "zod";
import { IsoDate, Lang, text } from "./primitives";
import {
  MarketingAgentId,
} from "./marketing-org";
import {
  MarketingOwner,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingLooseMeasure } from "./marketing-fields-b1";
import { marketingArtifact } from "./marketing-envelope";

const Time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

const Welcome = marketingSection({
  languages: z.array(z.strictObject({ who: text(1, 80), language: Lang }))
    .min(1),
  subject: text(1, 200),
  greeting: z.strictObject({ name: text(1, 80), title: text(1, 80) }),
  message: z.strictObject({
    whatHappensNext: marketingProse(400),
    whatWeNeed: marketingProse(500),
    by: IsoDate,
  }),
  kickoff: z.strictObject({
    date: IsoDate,
    time: Time,
    link: marketingKnown(text(1, 300)),
  }),
  accessRequestList: text(1, 300),
  contacts: z.strictObject({
    accountManager: text(1, 200),
    onboardingAgent: text(1, 200),
    escalation: text(1, 200),
  }),
  wontAsk: z.array(text(1, 120)).min(1),
  arabic: z.strictObject({
    text: marketingProse(1200),
    gloss: marketingProse(1200),
  }).optional(),
});

const Agenda = marketingSection({
  duration: MarketingLooseMeasure,
  attendees: marketingTable(z.strictObject({
    attendee: text(1, 80),
    role: text(1, 120),
  }), { min: 1 }),
  items: marketingTable(z.strictObject({
    minutes: MarketingLooseMeasure,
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

const ResponseTimes = marketingSection({
  agencyToClient: marketingTable(z.strictObject({
    channel: text(1, 80),
    urgency: z.enum(["normal", "urgent"]),
    withinHours: MarketingLooseMeasure,
  }), { min: 1 }),
  clientToAgencyApprovalWorkingDays: z.number().int().min(1),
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

const FirstDays = marketingSection({
  days: marketingTable(z.strictObject({
    days: text(1, 60),
    output: marketingProse(500),
    owner: MarketingOwner,
  }), { min: 1 }),
  firstVisibleValue: marketingProse(500),
});

/** The body of an onboarding pack, one key per template part. */
export const MarketingOnboardingPackBody = z.strictObject({
  partAWelcomeMessage: Welcome,
  partBKickoffAgenda: Agenda,
  partCProjectSetup: Setup,
  partDAgreedResponseTimes: ResponseTimes,
  partEOnboardingTimeline: marketingTable(Milestone, { min: 1 }),
  partFFirst14Days: FirstDays,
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
  "Part B. Kickoff agenda": "partBKickoffAgenda",
  "Part C. Project setup": "partCProjectSetup",
  "Part D. Agreed response times": "partDAgreedResponseTimes",
  "Part E. Onboarding timeline": "partEOnboardingTimeline",
  "Part F. First 14 days": "partFFirst14Days",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_ONBOARDING_PACK_HEADER = [] as const;
