import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingMeasure,
  MarketingOwner,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import {
  MarketingLooseMeasure,
  marketingOrNotApplicable,
} from "./marketing-fields-b6a";
import { marketingArtifact } from "./marketing-envelope";

const Scope = marketingSection({
  businessModel: z.enum(["e-commerce", "lead-generation", "b2b", "blend"]),
  goal: z.strictObject({
    number: MarketingLooseMeasure,
    definition: text(1, 300),
  }),
  sendableList: z.strictObject({
    count: z.number().int().min(0),
    definition: marketingProse(500),
    countedOn: IsoDate,
  }),
  today: text(1, 300),
});

const Stage = z.strictObject({
  stage: text(1, 80),
  entry: text(1, 160),
  exit: text(1, 160),
  size: z.number().int().min(0),
  owner: MarketingOwner,
});

const Flow = z.strictObject({
  flow: text(1, 120),
  trigger: text(1, 200),
  steps: text(1, 200),
  goal: text(1, 200),
});

const Flows = marketingSection({
  flows: marketingTable(Flow, { min: 1 }),
  suppressionAndPriority: marketingProse(500),
  releaseGate: z.strictObject({
    threshold: MarketingMeasure,
    releaser: MarketingOwner,
    review: text(1, 200),
  }),
  standingRelease: marketingOrNotApplicable(z.strictObject({
    flows: text(1, 120),
    audience: text(1, 200),
    hours: text(1, 120),
    frequencyCap: text(1, 120),
    stopRules: text(1, 200),
    owner: MarketingOwner,
    endDate: IsoDate,
  })),
  backFill: z.strictObject({
    enter: text(1, 200),
    batch: MarketingLooseMeasure,
  }),
});

const Timing = marketingSection({
  delays: marketingTable(z.strictObject({
    flow: text(1, 120),
    delays: text(1, 300),
  }), { min: 1 }),
  sendHours: marketingTable(z.strictObject({
    channel: text(1, 60),
    window: text(1, 120),
  }), { min: 1 }),
  frequencyCap: MarketingLooseMeasure,
  calendar: marketingProse(500),
});

const Segment = z.strictObject({
  name: text(1, 120),
  rule: text(1, 200),
  decision: text(1, 200),
  refresh: text(1, 80),
  minimumTestSize: z.union([
    z.number().int().min(1),
    z.strictObject({ notKnown: text(1, 300) }),
  ]),
});

const Criterion = z.strictObject({
  criterion: text(1, 200),
  points: z.number().int().min(0),
});

const Scoring = z.strictObject({
  fit: z.strictObject({
    criteria: marketingTable(Criterion, { min: 1 }),
    total: z.number().int(),
  }),
  engagement: z.strictObject({
    criteria: marketingTable(Criterion, { min: 1 }),
    decay: text(1, 200),
  }),
  routing: z.strictObject({
    bands: marketingTable(z.strictObject({
      band: text(1, 80),
      action: text(1, 200),
    }), { min: 1 }),
    owner: MarketingOwner,
  }),
  firstTouch: z.strictObject({
    highIntent: MarketingLooseMeasure,
    others: MarketingLooseMeasure,
    outsideHours: text(1, 200),
  }),
  review: z.strictObject({ date: IsoDate, data: text(1, 200) }),
}).superRefine((s, ctx) => {
  const sum = s.fit.criteria.reduce((n, c) => n + c.points, 0);
  if (s.fit.total !== 20 || sum !== s.fit.total) {
    ctx.addIssue({
      code: "custom",
      path: ["fit", "total"],
      message: "the fit points total 20",
    });
  }
});

const Channel = z.strictObject({
  optIn: text(1, 300),
  wordingVersion: text(1, 80),
  record: text(1, 200),
  sender: text(1, 200),
  hours: text(1, 120),
  cap: text(1, 120),
  handOver: text(1, 200),
});

const Channels = marketingSection({
  email: marketingOrNotApplicable(Channel),
  whatsapp: marketingOrNotApplicable(Channel),
  sms: marketingOrNotApplicable(Channel),
});

const Data = marketingSection({
  fields: z.array(text(1, 120)).min(1),
  leadSourceAndUtm: z.strictObject({
    source: text(1, 200),
    medium: text(1, 120),
    campaign: text(1, 200),
  }),
  events: marketingTable(z.strictObject({
    event: text(1, 120),
    system: text(1, 120),
  }), { min: 1 }),
  adFeedback: marketingOrNotApplicable(marketingProse(500)),
});

/** The body of a lifecycle map, one key per template section. */
export const MarketingLifecycleMapBody = z.strictObject({
  scope: Scope,
  stages: marketingTable(Stage, { min: 1 }),
  flows: Flows,
  timingAndFrequency: Timing,
  segments: marketingTable(Segment, { min: 1 }),
  leadScoring: marketingOrNotApplicable(Scoring),
  channelsAndConsent: Channels,
  dataAndTracking: Data,
});
export type MarketingLifecycleMapBody =
  z.infer<typeof MarketingLifecycleMapBody>;

/** The whole lifecycle map: frame and body. */
export const MarketingLifecycleMap =
  marketingArtifact("lifecycle-map", MarketingLifecycleMapBody);
export type MarketingLifecycleMap = z.infer<typeof MarketingLifecycleMap>;

/** Template heading -> body key. */
export const MARKETING_LIFECYCLE_MAP_SECTIONS = {
  "Scope": "scope",
  "Stages": "stages",
  "Flows": "flows",
  "Timing and frequency": "timingAndFrequency",
  "Segments": "segments",
  "Lead scoring": "leadScoring",
  "Channels and consent": "channelsAndConsent",
  "Data and tracking": "dataAndTracking",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_LIFECYCLE_MAP_HEADER = [] as const;
