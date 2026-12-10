import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingOwner,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Group = z.enum([
  "governance", "access", "data inventory", "roles", "sub-processors",
  "residency", "retention", "incident", "continuity", "ai use",
]);

const Questions = marketingSection({
  form: text(1, 200),
  received: IsoDate,
  questions: marketingTable(z.strictObject({
    number: z.number().int().min(1),
    group: Group,
    question: text(1, 600),
  }), { min: 1 }),
});

const Answer = z.strictObject({
  number: z.number().int().min(1),
  answer: z.enum(["yes", "no", "partly", "not in place"]),
  reason: text(1, 400),
  evidence: text(1, 200),
  owner: MarketingOwner,
});

const Held = marketingSection({
  held: marketingTable(text(1, 300), { min: 1 }),
  notHeld: marketingTable(text(1, 300), { min: 1 }),
});

const Roles = marketingSection({
  roles: marketingProse(500),
  subProcessors: marketingTable(z.strictObject({
    provider: text(1, 120),
    service: text(1, 120),
    dataSeen: text(1, 200),
    country: text(1, 120),
    trainsOnInputs: marketingKnown(z.enum(["yes", "no"])),
    pageRead: IsoDate,
  }), { min: 1 }),
});

const Retention = marketingSection({
  classes: marketingTable(z.strictObject({
    dataClass: text(1, 120),
    period: text(1, 200),
    deletionMethod: text(1, 200),
    onExit: text(1, 200),
  }), { min: 1 }),
});

const Breach = marketingSection({
  detection: text(1, 300),
  escalation: text(1, 300),
  hoursToTellClient: z.number().min(0).max(720),
  regulatorDecidedBy: marketingProse(300),
});

const Transfer = marketingSection({
  rows: marketingTable(z.strictObject({
    provider: text(1, 120),
    stored: text(1, 120),
    processed: text(1, 120),
    leavesUae: marketingKnown(z.enum(["yes", "no"])),
    basis: marketingKnown(text(1, 300)),
  }), { min: 1 }),
});

const NotClaimed = marketingSection({
  statement: z.literal("No certification or compliance is claimed."),
  notInPlace: marketingTable(z.strictObject({
    control: text(1, 200),
    plan: text(1, 300),
    owner: MarketingOwner,
    date: IsoDate,
  })),
  passedToCounsel: marketingTable(text(1, 200)),
});

/** The body of the answers, one key per template section. */
export const MarketingSecurityQuestionnaireAnswersBody = z.strictObject({
  regime: z.enum(["federal", "DIFC", "ADGM"]),
  registerReadOn: IsoDate,
  questions: Questions,
  answers: marketingTable(Answer, { min: 1 }),
  held: Held,
  roles: Roles,
  retention: Retention,
  breach: Breach,
  transfer: Transfer,
  notClaimed: NotClaimed,
}).superRefine((b, ctx) => {
  const asked = new Set(b.questions.questions.map((q) => q.number));
  b.answers.forEach((a, i) => {
    if (!asked.has(a.number)) {
      ctx.addIssue({ code: "custom", path: ["answers", i, "number"],
        message: "an answer needs a question of that number" });
    }
  });
  for (const n of asked) {
    if (!b.answers.some((a) => a.number === n)) {
      ctx.addIssue({ code: "custom", path: ["answers"],
        message: `question ${n} has no answer` });
    }
  }
});
export type MarketingSecurityQuestionnaireAnswersBody =
  z.infer<typeof MarketingSecurityQuestionnaireAnswersBody>;

/** The whole document: frame and body. */
export const MarketingSecurityQuestionnaireAnswers = marketingArtifact(
  "security-questionnaire-answers",
  MarketingSecurityQuestionnaireAnswersBody);
export type MarketingSecurityQuestionnaireAnswers =
  z.infer<typeof MarketingSecurityQuestionnaireAnswers>;

/** Template heading -> body key (header lines are the frame). */
export const MARKETING_SECURITY_QUESTIONNAIRE_ANSWERS_SECTIONS = {
  "1. Questions as received": "questions",
  "2. Answers": "answers",
  "3. What we hold, what we do not": "held",
  "4. Roles and sub-processors": "roles",
  "5. Retention and deletion": "retention",
  "6. Breach notice": "breach",
  "7. Transfer basis and residency": "transfer",
  "8. What is not claimed": "notClaimed",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_SECURITY_QUESTIONNAIRE_ANSWERS_HEADER =
  ["regime", "registerReadOn"] as const;
