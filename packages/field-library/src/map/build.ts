import { marketingClientLine } from "@payroll/contract";
import type { Form, Leaf, PlaybookId, Watch } from "../types";

export const W: Record<string, Watch> = {
  health: { who: "the health ministry and the emirate's health " +
    "authority (DHA in Dubai, DoH in Abu Dhabi)" },
  food: { who: "the emirate's municipality (Dubai Municipality in " +
    "Dubai) for food claims" },
  alcohol: { who: "the emirate's licensing and tourism authority, and " +
    "the municipality, for anything touching alcohol" },
  property: { who: "the property regulator (RERA in Dubai, ADREC in " +
    "Abu Dhabi)" },
  education: { who: "the education regulator (KHDA in Dubai, ADEK in " +
    "Abu Dhabi)" },
  finance: { who: "the Central Bank, or the Capital Market Authority " +
    "for securities and funds" },
  tourism: { who: "the tourism authority (DET in Dubai, DCT in Abu " +
    "Dhabi)" },
  events: { who: "the events and ticketing authority (DET in Dubai, " +
    "DCT in Abu Dhabi)" },
  trade: { who: "the consumer-protection authority of the emirate " +
    "(DET in Dubai, ADDED in Abu Dhabi)" },
};

export const NOT_READ = "not found: the activity lists were not read; " +
  "the words are a hypothesis to check against the Dubai and Abu Dhabi " +
  "activity searches";

/** acts: words joined by "|". watch: a key of W, or "". */
export function leaf(
  group: string, id: string, en: string, acts: string,
  mapCategory: string, playbook: PlaybookId, watch = "",
): Leaf {
  return {
    id, group, en, ar: marketingClientLine(`sectors.${id}`).ar,
    activities: acts.split("|"), mapCategory,
    playbook, watched: watch ? (W[watch] ?? null) : null,
    activitySource: NOT_READ, forms: formsOf(group), siblings: [],
  };
}

const FORMS: Record<string, Form[]> = {
  "food-and-drink": ["dine-in", "delivery-first", "venue"],
  health: ["clinic", "hospital", "field-team"],
  "beauty-wellness": ["studio", "venue"],
  fitness: ["studio", "venue"],
  retail: ["showroom", "online"],
  "real-estate": ["office", "online"],
  "property-services": ["field-team", "office"],
  automotive: ["showroom", "venue", "online"],
  education: ["venue", "online"],
  professional: ["office", "online"],
  finance: ["office", "online"],
  hospitality: ["venue", "online"],
  events: ["venue", "studio"],
  technology: ["office", "online"],
  logistics: ["office", "field-team"],
  other: ["office", "venue"],
};

export function formsOf(group: string): Form[] {
  return FORMS[group] ?? ["venue"];
}
