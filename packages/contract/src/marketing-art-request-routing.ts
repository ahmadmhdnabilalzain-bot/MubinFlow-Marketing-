import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingMeasure,
  MarketingPerson,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Request = marketingSection({
  sender: MarketingPerson,
  quote: marketingProse(800),
  date: IsoDate,
  channel: text(1, 80),
  scopeLine: marketingProse(500),
  scopeLineSource: text(1, 200),
});

const Change = marketingSection({
  deliverables: marketingProse(500),
  deliveryDate: IsoDate,
  hours: MarketingMeasure,
  arithmetic: marketingProse(400),
  rate: Money,
  price: Money,
  removedOrMoved: marketingProse(600),
});

const Effect = marketingSection({
  schedule: marketingKnown(marketingProse(600)),
  resources: marketingKnown(marketingProse(600)),
  results: marketingKnown(Money),
  margin: marketingKnown(MarketingMeasure), // percentage points
});

const Option = z.strictObject({
  offer: marketingProse(600),
  price: Money,
  date: IsoDate,
});

const cents = (m: string) => Math.round(Number(m) * 100);

/** The body of a new order, one key per template section. */
export const MarketingRequestRoutingBody = z.strictObject({
  request: Request,
  change: Change,
  effect: Effect,
  options: marketingTable(Option, { min: 2, max: 3 }),
  recommendation: marketingProse(2500),
}).superRefine((b, ctx) => {
  const { hours, rate, price } = b.change;
  if (hours.unit !== "hours") {
    ctx.addIssue({ code: "custom", path: ["change", "hours", "unit"],
      message: "the change is counted in hours" });
  } else if (Math.round(hours.value * cents(rate)) !== cents(price)) {
    ctx.addIssue({ code: "custom", path: ["change", "price"],
      message: "price is hours at the rate card" });
  }
});
export type MarketingRequestRoutingBody =
  z.infer<typeof MarketingRequestRoutingBody>;

/** The whole new order: frame and body. */
export const MarketingRequestRouting =
  marketingArtifact("request-routing", MarketingRequestRoutingBody);
export type MarketingRequestRouting = z.infer<typeof MarketingRequestRouting>;

/** Template heading -> body key. */
export const MARKETING_REQUEST_ROUTING_SECTIONS = {
  "Request": "request",
  "Change": "change",
  "Effect": "effect",
  "Options": "options",
  "Recommendation": "recommendation",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_REQUEST_ROUTING_HEADER = [] as const;
