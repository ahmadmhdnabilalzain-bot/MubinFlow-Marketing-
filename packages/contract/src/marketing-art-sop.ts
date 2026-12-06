import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingMeasure,
  MarketingOwner,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingAgentId, MarketingArtifactId } from "./marketing-org";
import { marketingArtifact } from "./marketing-envelope";

const Role = z.strictObject({
  who: MarketingOwner,
  responsibility: marketingProse(500),
});

const Step = z.strictObject({
  action: marketingProse(800),
  doneWhen: marketingProse(500),
});

const Change = z.strictObject({
  date: IsoDate,
  version: z.string().regex(/^v\d+$/),
  change: text(1, 300),
  reason: text(1, 300),
  signer: MarketingAgentId,
});

const Identity = marketingSection({
  sopId: text(1, 40),
  title: text(1, 200),
  owner: MarketingAgentId,
  backup: MarketingAgentId,
  reviewDate: IsoDate,
  appliesTo: marketingProse(500),
  doesNotApplyTo: marketingProse(500),
});

/** The body of the standard operating procedure. */
export const MarketingSopBody = z.strictObject({
  identity: Identity,
  purpose: marketingProse(600),
  triggerAndInputs: marketingSection({
    trigger: marketingProse(800),
    inputs: z.array(z.union([MarketingArtifactId, text(1, 200)])).min(1),
  }),
  roles: marketingTable(Role, { min: 1 }),
  toolsAndAccess: marketingProse(800),
  steps: marketingTable(Step, { min: 7, max: 15 }),
  decisionPoints: z.array(marketingProse(500)).min(1),
  qualityGate: marketingProse(800),
  guardrails: z.array(marketingProse(300)).min(1),
  failureModes: z.array(marketingProse(400)).min(1),
  outputsAndRecords: marketingSection({
    produced: text(1, 200),
    storedAt: text(1, 200),
    logged: marketingProse(500),
    retentionMonths: z.number().int().min(1),
  }),
  timeAndServiceLevel: marketingSection({
    effortPerRun: MarketingMeasure,
    longestWait: MarketingMeasure,
  }),
  changeLog: marketingTable(Change, { min: 1 }),
  testRecord: marketingSection({
    tester: MarketingOwner,
    date: IsoDate,
    asked: marketingProse(500),
    fixed: marketingProse(500),
  }),
});
export type MarketingSopBody = z.infer<typeof MarketingSopBody>;

/** The whole standard operating procedure: frame and body. */
export const MarketingSop = marketingArtifact("sop", MarketingSopBody);
export type MarketingSop = z.infer<typeof MarketingSop>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_SOP_SECTIONS = {
  "Identity": "identity",
  "Purpose": "purpose",
  "Trigger and inputs": "triggerAndInputs",
  "Roles": "roles",
  "Tools and access": "toolsAndAccess",
  "Steps": "steps",
  "Decision points": "decisionPoints",
  "Quality gate": "qualityGate",
  "Guardrails": "guardrails",
  "Failure modes": "failureModes",
  "Outputs and records": "outputsAndRecords",
  "Time and service level": "timeAndServiceLevel",
  "Change log": "changeLog",
  "Test record": "testRecord",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_SOP_HEADER = [] as const;
