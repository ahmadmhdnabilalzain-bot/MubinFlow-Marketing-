import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingAgentId, MarketingArtifactId } from "./marketing-org";
import { marketingArtifact } from "./marketing-envelope";

const Tool = z.strictObject({
  tool: text(1, 120),
  accountType: text(1, 300),
  permissionLevel: text(1, 300),
});

const Step = z.strictObject({
  action: marketingProse(800),
  doneWhen: marketingProse(500),
});

const Failure = z.strictObject({
  whatGoesWrong: text(1, 200),
  howToSpot: text(1, 300),
  whatToDo: text(1, 300),
});

const Change = z.strictObject({
  date: IsoDate,
  version: text(1, 20),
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

const QualityGate = marketingSection({
  checked: marketingProse(800),
  by: text(1, 200),
  evidence: text(1, 300),
  failAction: text(1, 300),
  checklist: text(1, 300),
});

const Roles = marketingSection({
  does: marketingProse(800),
  signsOff: marketingProse(500),
  releases: marketingProse(500),
  told: marketingProse(500),
});

/** The body of the standard operating procedure. */
export const MarketingSopBody = z.strictObject({
  identity: Identity,
  purpose: marketingProse(600),
  triggerAndInputs: marketingSection({
    trigger: marketingProse(800),
    inputs: z.array(z.union([MarketingArtifactId, text(1, 200)])).min(1),
  }),
  roles: Roles,
  toolsAndAccess: marketingTable(Tool, { min: 1 }),
  steps: marketingTable(Step, { min: 7, max: 15 }),
  decisionPoints: z.array(marketingProse(500)).min(1),
  qualityGate: QualityGate,
  guardrails: z.array(marketingProse(300)).min(1),
  failureModes: marketingTable(Failure, { min: 1 }),
  outputsAndRecords: marketingSection({
    artifact: text(1, 200),
    storedAt: text(1, 200),
    logged: marketingProse(400),
    retention: text(1, 120),
  }),
  timeAndServiceLevel: marketingSection({
    effort: text(1, 200),
    longestWait: text(1, 200),
  }),
  changeLog: marketingTable(Change, { min: 1 }),
  testRecord: marketingSection({
    testedBy: text(1, 120),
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
