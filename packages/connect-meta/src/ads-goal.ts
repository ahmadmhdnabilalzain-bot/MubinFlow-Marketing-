// What each plan objective needs on Meta: the campaign objective, the
// ad set's destination, optimisation goal and billing event, the
// promoted object, and the fields the plan must carry, all refused
// before any call when missing. Pages (read 2026-12-10): Ad Campaign
// Group reference, "Objective Mapping" (outcome objective, destination
// type, optimisation goal, promoted object); Ad Set reference (goal
// list, `destination_type`); Ad Set Promoted Object reference
// (`pixel_id` needs `custom_event_type`; `object_store_url` needs
// `application_id`; `page_id`, `whatsapp_phone_number`); Ad Set
// Destination Type page; Create an ad creative page (`object_story_spec`
// and `link_data`). Where the pages list more than one goal we hold
// only the ones named below, and billing is `IMPRESSIONS` throughout:
// the stricter reading. Messaging links and the store-to-device
// match are read from the pages' examples and noted where used.
import { z } from "zod";
import { LeadForm, questionsOk } from "./ads-leadform";

const id = z.string().regex(/^\d{5,30}$/);
const https = z.string().max(2000).regex(/^https:\/\/[^\s"'<>]+$/);
const text = (n: number) => z.string().trim().min(1).max(n);

/** Per creative: the words and the stored image of a story ad. */
export const Copy = z.strictObject({ message: text(500),
  headline: text(40).optional(), imageHash: z.string()
    .regex(/^[0-9a-f]{32}$/) });
export type Copy = z.infer<typeof Copy>;
const copy = z.record(z.string(), Copy);

/** Conversion events a sales ad set may optimise for here: the
 * purchase funnel only, narrower than the promoted-object page. */
export const SALES_EVENTS = ["PURCHASE", "ADD_TO_CART",
  "INITIATED_CHECKOUT", "ADD_PAYMENT_INFO", "ADD_TO_WISHLIST"] as const;
const CTAS = ["SIGN_UP", "APPLY_NOW", "GET_QUOTE", "LEARN_MORE",
  "SUBSCRIBE", "CONTACT_US"] as const;

/** Where the people go, by kind; each kind has its own fields. */
export const Destination = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.literal("instant-form"), pageId: id,
    link: https, cta: z.enum(CTAS).optional(), copy,
    form: z.union([z.strictObject({ id }), LeadForm]) }),
  z.strictObject({ kind: z.literal("website-sales"), pixelId: id,
    event: z.enum(SALES_EVENTS) }),
  z.strictObject({ kind: z.literal("whatsapp"), pageId: id, copy,
    phone: z.string().regex(/^[1-9]\d{7,14}$/) }),
  z.strictObject({ kind: z.literal("messenger"), pageId: id, copy }),
  z.strictObject({ kind: z.literal("app"), appId: id,
    store: z.enum(["apple", "google"]), storeUrl: https }),
]);
export type Destination = z.infer<typeof Destination>;

/** A creative made from words, not from an existing post. */
export type Story = { pageId: string; link: string;
  cta: { type: string; value: Record<string, string> };
  copy: Record<string, Copy>; formId?: string; form?: LeadForm };

/** All an ad set and its ads need beyond the common part. */
export type Goal = { objective: string; goal: string; billing: string;
  destType?: string; promoted?: Record<string, string>;
  targeting?: Record<string, unknown>; story?: Story };

type Rule = { objective: string; goals: string[]; plan: string[] };
const RULES: Record<Destination["kind"], Rule> = {
  "instant-form": { objective: "OUTCOME_LEADS", plan: ["leads"],
    goals: ["LEAD_GENERATION", "QUALITY_LEAD"] },
  "website-sales": { objective: "OUTCOME_SALES", plan: ["sales"],
    goals: ["OFFSITE_CONVERSIONS"] },
  whatsapp: { objective: "OUTCOME_ENGAGEMENT", plan: ["messages"],
    goals: ["CONVERSATIONS"] },
  messenger: { objective: "OUTCOME_ENGAGEMENT", plan: ["messages"],
    goals: ["CONVERSATIONS"] },
  app: { objective: "OUTCOME_APP_PROMOTION", plan: ["app-installs"],
    goals: ["APP_INSTALLS", "LINK_CLICKS"] },
};

/** Plan objectives that need a `destination` in the settings. */
export const NEEDS_DESTINATION = ["leads", "sales", "messages",
  "app-installs"];
/** The plan objectives that promote an existing Page post. */
export const FROM_POST = ["awareness", "traffic", "engagement"];

type Pick = { optimizationGoal?: string | undefined;
  billingEvent?: string | undefined;
  destination?: Destination | undefined };
export type Found = { why: string } | { g: Goal };

const storeOk = (d: Extract<Destination, { kind: "app" }>) =>
  d.store === "apple" ? /^https:\/\/apps\.apple\.com\//.test(d.storeUrl)
    : /^https:\/\/play\.google\.com\/store\/apps\//.test(d.storeUrl);

function promoted(d: Destination): Record<string, string> | undefined {
  if (d.kind === "instant-form") return { page_id: d.pageId };
  if (d.kind === "website-sales") return { pixel_id: d.pixelId,
    custom_event_type: d.event };
  if (d.kind === "whatsapp") return { page_id: d.pageId,
    whatsapp_phone_number: d.phone };
  if (d.kind === "messenger") return { page_id: d.pageId };
  return { application_id: d.appId, object_store_url: d.storeUrl };
}

function story(d: Destination): Story | undefined {
  if (d.kind === "instant-form") return { pageId: d.pageId,
    link: d.link, cta: { type: d.cta ?? "LEARN_MORE", value: {} },
    copy: d.copy, ...("name" in d.form ? { form: d.form } : {}),
    ...("id" in d.form ? { formId: d.form.id } : {}) };
  if (d.kind === "whatsapp") return { pageId: d.pageId, copy: d.copy,
    link: `https://api.whatsapp.com/send?phone=${d.phone}`,
    cta: { type: "WHATSAPP_MESSAGE",
      value: { app_destination: "WHATSAPP" } } };
  if (d.kind === "messenger") return { pageId: d.pageId, copy: d.copy,
    link: `https://m.me/${d.pageId}`, cta: { type: "MESSAGE_PAGE",
      value: { app_destination: "MESSENGER" } } };
  return undefined;
}

/** Why a destination does not fit, before the goal is looked at. */
function destWhy(objective: string, d: Destination | undefined,
  creatives: string[]): string | undefined {
  if (!d) return `the objective "${objective}" needs a \`destination\` `
    + "in the platform settings";
  if (!RULES[d.kind].plan.includes(objective)) return `a ${d.kind} `
    + `destination does not fit the objective "${objective}"`;
  if (d.kind === "app" && !storeOk(d)) return "the store address is "
    + `not an ${d.store === "apple" ? "App Store" : "Google Play"} page`;
  if (d.kind === "instant-form" && "name" in d.form) {
    const q = questionsOk(d.form);
    if (q) return q;
  }
  if ("copy" in d && creatives.some((c) => !d.copy[c])) return "each "
    + "creative needs its message and image in the destination's `copy`";
  return undefined;
}

/** The goal of a plan's objective, or what is missing. `creatives`
 * are the plan's creative ids. */
export function resolve(objective: string, meta: string | undefined,
  s: Pick, creatives: string[]): Found {
  if (!NEEDS_DESTINATION.includes(objective)) {
    if (!meta || !s.optimizationGoal || !s.billingEvent) return {
      why: "optimizationGoal and billingEvent are required" };
    return { g: { objective: meta, goal: s.optimizationGoal,
      billing: s.billingEvent } };
  }
  const d = s.destination, why = destWhy(objective, d, creatives);
  if (why || !d) return { why: why ?? "no destination" };
  const rule = RULES[d.kind];
  const goal = s.optimizationGoal ?? rule.goals[0]!;
  if (!rule.goals.includes(goal)) return { why: `${goal} does not fit `
    + `a ${d.kind} destination (${rule.goals.join(", ")})` };
  if ((s.billingEvent ?? "IMPRESSIONS") !== "IMPRESSIONS") return {
    why: "billing is IMPRESSIONS for this objective" };
  const dt = d.kind === "instant-form" ? "ON_AD"
    : d.kind === "whatsapp" ? "WHATSAPP"
      : d.kind === "messenger" ? "MESSENGER" : undefined;
  const st = story(d), pr = promoted(d);
  return { g: { objective: rule.objective, goal, billing: "IMPRESSIONS",
    ...(dt ? { destType: dt } : {}), ...(pr ? { promoted: pr } : {}),
    ...(d.kind === "app" ? { targeting: { device_platforms: ["mobile"],
      user_os: [d.store === "apple" ? "iOS" : "Android"] } } : {}),
    ...(st ? { story: st } : {}) } };
}
