// The floor of 47 reference sites (LEDGER 4mg): "our minimum standard,
// a reference which we can never go below". The 4dw set is the ceiling
// we reach for; this set is the floor. The list lives here, in code,
// grouped by sector, so the council and the reviewers load the sites of
// the client's sector and the floor gate (marketing-floor-verdict.ts)
// can capture them. Sites are studied in our own words and never
// copied; no picture of theirs is kept. A sector with no floor site
// uses the whole set.
import { z } from "zod";

export const MARKETING_FLOOR_SECTORS = ["software", "hardware",
  "consumer", "food-drink", "law", "health", "property", "events"] as const;
export const MarketingFloorSector = z.enum(MARKETING_FLOOR_SECTORS);
export type MarketingFloorSector = z.infer<typeof MarketingFloorSector>;

/** A site's sector, or null for a general site: a design-level
 * reference for every client, in no one sector (LEDGER 4ng). */
export type MarketingFloorSite = { name: string; url: string;
  sector: MarketingFloorSector | null };

const site = (sector: MarketingFloorSector | null, name: string,
  host: string): MarketingFloorSite => ({ name, url: `https://${host}`,
  sector });

/** The 47 sites, as the owner gave them (LEDGER 4mg), and HorizonX, a
 * general site the owner added (LEDGER 4ng). A test pins every address
 * so none can be dropped silently. */
export const MARKETING_FLOOR_SITES: readonly MarketingFloorSite[] = [
  site("software", "Granola", "granola.ai"),
  site("software", "Baseten", "baseten.co"),
  site("software", "Voiceflow", "voiceflow.com"),
  site("software", "Harvey", "harvey.ai"),
  site("software", "Glean", "glean.com"),
  site("software", "Clay", "clay.com"),
  site("software", "Linear", "linear.app"),
  site("software", "Decagon", "decagon.ai"),
  site("software", "Sierra", "sierra.ai"),
  site("software", "Lindy", "lindy.ai"),
  site("software", "Relevance AI", "relevanceai.com"),
  site("software", "Dust", "dust.tt"),
  site("software", "LangChain", "langchain.com"),
  site("software", "Raycast", "raycast.com"),
  site("software", "Gorgias", "gorgias.com"),
  site("software", "Attio", "attio.com"),
  site("software", "Cal.com", "cal.com"),
  site("hardware", "Nothing", "nothing.tech"),
  site("hardware", "Daylight", "daylightcomputer.com"),
  site("hardware", "Shift5", "shift5.io"),
  site("hardware", "Seasats", "seasats.com"),
  site("consumer", "Oura", "ouraring.com"),
  site("consumer", "Polène", "eng.polene-paris.com"),
  site("consumer", "Arc'teryx", "arcteryx.com"),
  site("consumer", "Unimatic", "unimaticwatches.com"),
  site("consumer", "Aardvark Book Club", "aardvarkbookclub.com"),
  site("consumer", "Merit Beauty", "meritbeauty.com"),
  site("consumer", "Daydream", "daydream.ing"),
  site("consumer", "UND NY", "und-ny.com"),
  site("food-drink", "Delta Cafés", "deltacafes.com"),
  site("food-drink", "Casa Malka", "casamalka.com"),
  site("food-drink", "Thunderbuns", "thunderbuns.nl"),
  site("food-drink", "FineDine", "finedinemenu.com/en/"),
  site("law", "ALH Law", "alhlaw.com"),
  site("law", "Podhurst", "podhurst.com"),
  site("law", "Bick Law", "bicklawllp.com"),
  site("health", "One Medical", "onemedical.com"),
  site("health", "Tia", "asktia.com"),
  site("health", "Parsley Health", "parsleyhealth.com"),
  site("health", "Maven Clinic", "mavenclinic.com"),
  site("health", "Northwestern Medicine", "nm.org"),
  site("property", "Compass", "compass.com"),
  site("property", "Agent Frank", "agentfrank.ae"),
  site("events", "C2 Montréal", "c2montreal.com"),
  site("events", "BBF", "awwwards.com/sites/bbf"),
  site("events", "OFFF Forum", "awwwards.com/sites/offfforum"),
  site("events", "Susie Jay",
    "awwwards.com/sites/susie-jay-a-journey-of-love"),
  site(null, "HorizonX", "horizonx.so"),
];

/** What every maker that is handed the floor sites is told (LEDGER 4mt,
 * 4mw): the sites are the minimum, a baseline to study and to exceed,
 * never a template. Said once, here; the floor gate sends back work that
 * breaks it. */
export const MARKETING_FLOOR_NO_RESKIN = "Treat these references as the "
  + "minimum, not the ceiling. Study their layout, visual hierarchy and "
  + "polish as the baseline, and make a design that noticeably exceeds "
  + "them in aesthetics, usability and originality. Learn the principles "
  + "they teach (type, rhythm, hierarchy, motion, clarity, speed) and "
  + "never reproduce a reference's layout: its section order, grid or "
  + "composition kept with only colours, logo and words swapped is a "
  + "re-skin, and the floor gate sends it back however good it looks.";

/** Words in a business's own description, by floor sector. */
const WORDS: Record<MarketingFloorSector, string> = {
  law: "law legal lawyer solicitor advocate litigation notary",
  health: "health clinic medical dental dentist physio doctor wellness "
    + "hospital therapy care",
  property: "property realty broker developer rental villa apartment "
    + "estate",
  "food-drink": "food restaurant cafe coffee bakery catering menu dining "
    + "drink bar",
  hardware: "hardware device gadget wearable sensor electronics",
  software: "software saas platform app apps technology tech cloud ai",
  events: "event events festival conference culture museum gallery "
    + "exhibition",
  consumer: "consumer retail fashion beauty shop store jewellery watch "
    + "brand goods",
};

const words = (s: MarketingFloorSector) => new RegExp(
  `\\b(${WORDS[s].split(" ").join("|")})\\b`, "gi");

/** The floor sector a business sector falls in, or null when none is
 * clearly its own (an unmapped sector uses the whole set). A floor
 * sector's own name maps to itself. The sector with most word matches
 * wins; a tie maps to nothing. */
export function marketingFloorSectorOf(sector: string):
  MarketingFloorSector | null {
  const own = MarketingFloorSector.safeParse(sector.trim().toLowerCase());
  if (own.success) return own.data;
  const hits = MARKETING_FLOOR_SECTORS.map((s) => ({ s,
    n: (sector.match(words(s)) ?? []).length }))
    .filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
  const top = hits[0];
  if (!top || hits[1]?.n === top.n) return null;
  return top.s;
}

/** The floor sites of a sector (a floor sector or a business's own
 * words) and every general site, or the whole set when the sector has
 * none. */
export function marketingFloorFor(sector: string):
  readonly MarketingFloorSite[] {
  const id = marketingFloorSectorOf(sector);
  return id === null ? MARKETING_FLOOR_SITES
    : MARKETING_FLOOR_SITES.filter((s) => s.sector === id
      || s.sector === null);
}

/** The study files of a floor sector, under
 * skills/web-developer/library/floor/: the sector's name, then `-2`,
 * `-3` where a file was split. */
export const MARKETING_FLOOR_FILE_DIR = "web-developer/library/floor";
export const MARKETING_FLOOR_FILE_STEM: Record<MarketingFloorSector,
  string> = { software: "software", hardware: "hardware",
  consumer: "consumer", "food-drink": "food-drink", law: "law",
  health: "health", property: "property", events: "events" };

/** Whether a file name in the floor folder is a study of a sector. */
export function marketingFloorFileOf(name: string):
  MarketingFloorSector | null {
  const m = /^(.+?)(-\d)?\.md$/.exec(name);
  const hit = MARKETING_FLOOR_SECTORS.find((s) =>
    MARKETING_FLOOR_FILE_STEM[s] === m?.[1]);
  return hit ?? null;
}
