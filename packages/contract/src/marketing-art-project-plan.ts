import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingClock,
  MarketingMeasure,
  MarketingPercent,
  MarketingWeekday,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingAgentId } from "./marketing-org";
import { marketingArtifact } from "./marketing-envelope";
import {
  MarketingPlanCapacity,
  MarketingPlanDates,
  MarketingPlanDeliverable,
  MarketingPlanDeliverableParty,
  MarketingPlanRaci,
  MarketingPlanTask,
} from "./marketing-art-project-plan-rows";
import { boundedText } from "./marketing-bounds";

function sameIds(ctx: z.RefinementCtx, at: (string | number)[],
  one: string[], two: string[]) {
  two.forEach((id, i) => {
    if (one[i] !== id) {
      ctx.addIssue({ code: "custom", path: [...at, i, "id"],
        message: "both tables list the same ids, in the same order" });
    }
  });
  if (two.length !== one.length) {
    ctx.addIssue({ code: "custom", path: at,
      message: "both tables have the same rows" });
  }
}

const Window = z.strictObject({ start: IsoDate, end: IsoDate })
  .refine((w) => w.end >= w.start,
    { message: "a window ends after it starts", path: ["end"] });

const Objective = marketingSection({
  objective: z.strictObject({
    goal: marketingProse(600),
    kpi: MarketingMeasure,
  }),
  planningWindow: Window,
  fixedDates: marketingTable(z.strictObject({
    date: IsoDate,
    source: text(1, 200),
  })),
  commitments: marketingTable(z.strictObject({
    date: IsoDate,
    deliverable: text(1, 200),
    givenBy: MarketingAgentId,
  })),
  whatChanged: z.union([
    marketingProse(400),
    z.strictObject({ notApplicable: text(1, 300) }),
  ]),
  monthlyMediaBudget: Money,
});

const TaskIds = z.array(boundedText(1, 20, "id"));

const Deliverables = marketingSection({
  list: marketingTable(MarketingPlanDeliverable, { min: 1 }),
  parties: marketingTable(MarketingPlanDeliverableParty, { min: 1 }),
  laterPhases: marketingTable(z.strictObject({
    phase: text(1, 60),
    window: Window,
    content: text(1, 200),
  })),
});

const Schedule = marketingSection({
  tasks: marketingTable(MarketingPlanTask, { min: 1 }),
  dates: marketingTable(MarketingPlanDates, { min: 1 }),
  estimateMethod: marketingProse(600),
});

const CriticalPath = marketingSection({
  chains: marketingTable(TaskIds, { min: 1 }),
  totalWorkingDays: z.number().min(0),
  endDate: IsoDate,
  nearCritical: z.strictObject({ tasks: TaskIds, slackDays: z.number() }),
  projectBuffer: z.strictObject({
    days: z.number().min(0),
    percentOfPath: MarketingPercent,
    reason: text(1, 200),
    window: Window,
  }),
  otherBuffers: marketingProse(500),
  forecastDate: IsoDate,
  committedDate: IsoDate,
  gapWorkingDays: z.number().int(),
  p85Date: IsoDate.optional(), // template: "when it differs"
});

const Holiday = z.strictObject({
  holiday: text(1, 120),
  status: z.enum(["announced", "estimate"]),
  dates: z.array(IsoDate).min(1),
});

/** An official announcement of a moon-sighted day, as recorded. */
const Announced = z.strictObject({
  event: z.enum(["ramadan-start", "ramadan-end", "eid-al-fitr",
    "arafat-day", "eid-al-adha", "hijri-new-year", "prophets-birthday"]),
  hijriYear: z.number().int(),
  date: IsoDate,
  holidayDates: z.array(IsoDate).min(1).optional(),
  source: text(1, 200),
  announcedOn: IsoDate,
});

const Calendar = marketingSection({
  clientWeek: marketingProse(400),
  holidays: marketingTable(Holiday),
  ramadan: z.strictObject({
    startsAbout: IsoDate,
    reducedHoursPerDay: MarketingMeasure,
  }),
  leaveAndSummer: marketingProse(400),
  weekendRule: z.array(MarketingWeekday).min(1),
  daysRemoved: z.array(IsoDate),
  announcements: z.array(Announced).optional(),
  /** Holiday dates the client says it opens on. */
  opens: z.array(IsoDate).optional(),
});

const Capacity = marketingSection({
  rows: marketingTable(MarketingPlanCapacity, { min: 1 }),
  confirmation: z.strictObject({
    version: z.number().int().min(1),
    date: IsoDate,
  }),
});

const Cadence = marketingSection({
  dailyCheck: MarketingClock,
  digestTime: MarketingClock,
  weekly: z.strictObject({
    planningDay: MarketingWeekday,
    reportDay: MarketingWeekday,
    reportTime: MarketingClock,
    recipients: z.array(MarketingAgentId).min(1),
  }),
  limits: marketingProse(400),
  escalationLadder: marketingTable(text(1, 200), { min: 1 }),
  changeIntake: marketingProse(400),
});

/** The body of a project plan, one key per template section. */
export const MarketingProjectPlanBody = z.strictObject({
  objectiveAndCommitments: Objective,
  deliverables: Deliverables,
  taskSchedule: Schedule,
  criticalPathAndBuffers: CriticalPath,
  calendar: Calendar,
  responsibilityMatrix: marketingTable(MarketingPlanRaci, { min: 1 }),
  capacity: Capacity,
  cadenceAndEscalation: Cadence,
}).superRefine((b, ctx) => {
  const { tasks, dates } = b.taskSchedule;
  sameIds(ctx, ["deliverables", "parties"],
    b.deliverables.list.map((d) => d.id),
    b.deliverables.parties.map((d) => d.id));
  sameIds(ctx, ["taskSchedule", "dates"], tasks.map((t) => t.id),
    dates.map((d) => d.id));
  const ids = new Set(tasks.map((t) => t.id));
  dates.forEach((d, i) => {
    const at = (k: string) => ["taskSchedule", "dates", i, k];
    if (d.end < d.start) {
      ctx.addIssue({ code: "custom", path: at("end"),
        message: "a task ends after it starts" });
    }
    d.after.forEach((a, j) => {
      if (!ids.has(a)) {
        ctx.addIssue({ code: "custom", path: [...at("after"), j],
          message: `${a} is not a task of the plan` });
      }
    });
  });
});
export type MarketingProjectPlanBody =
  z.infer<typeof MarketingProjectPlanBody>;

/** The whole project plan: frame and body. */
export const MarketingProjectPlan =
  marketingArtifact("project-plan", MarketingProjectPlanBody);
export type MarketingProjectPlan = z.infer<typeof MarketingProjectPlan>;

/** Template heading -> body key. */
export const MARKETING_PROJECT_PLAN_SECTIONS = {
  "Objective and commitments": "objectiveAndCommitments",
  "Deliverables": "deliverables",
  "Task schedule": "taskSchedule",
  "Critical path and buffers": "criticalPathAndBuffers",
  "Calendar": "calendar",
  "Responsibility matrix": "responsibilityMatrix",
  "Capacity": "capacity",
  "Cadence and escalation": "cadenceAndEscalation",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_PROJECT_PLAN_HEADER = [] as const;
