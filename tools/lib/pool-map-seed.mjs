// Seed text of org/knowledge-map.json: the entry of every segment
// (what it holds, when to open it) and the door's rule modules per
// service. After the first build the file is hand-kept.
import { SERVICES, SEGMENTS } from "./pool-seed.mjs";

const HOLDS = {
  rules: "Ban lists, standards and owner rules binding every output",
  craft: "How the work is made: playbooks, frameworks, matrices",
  taste: "What good looks like, what is slop; the taste library",
  studies: "Rival studies, worked examples, references, sources",
  "review-bar": "The bar the work is judged by: checklists, standards",
  "order-steps": "The steps of an order, who does what, the hand-offs",
};
const WHEN = {
  rules: "Always: carried whole on every call of the service",
  craft: "Before making: how the work is done and by whom",
  taste: "Before choosing a direction, and when judging taste",
  studies: "When you need an example or a rival's move to check",
  "review-bar": "Before handing over, and when reviewing others",
  "order-steps": "When planning, moving or reporting on an order",
};
const SERVICE = {
  website: ["websites and web apps", ["ui-bans", "ui-bans-2", "ui-bans-3",
    "seo-geo-bans", "seo-geo-rubric", "ambition-copy",
    "seo-geo-answer-blocks"]],
  "logo-and-identity": ["logos, business cards, signatures, stamps",
    ["ui-bans", "ui-bans-2", "ui-bans-3", "logo-bans", "card-bans"]],
  "social-content": ["social media content creation", ["ui-bans",
    "ui-bans-2", "ui-bans-3", "ambition-copy",
    "seo-geo-bans"]],
  "seo-geo": ["SEO, GEO and related services", ["seo-geo-bans",
    "seo-geo-rubric", "ambition-copy", "seo-geo-answer-blocks"]],
  "social-campaigns": ["scheduling and campaign management", ["ui-bans",
    "ui-bans-2", "ui-bans-3", "ambition-copy"]],
  "ugc-photo-video": ["UGC, photography, videography (held)",
    ["ui-bans", "ui-bans-2", "ui-bans-3"]],
};

export function seedServices() {
  const out = {};
  for (const s of SERVICES) {
    const [what, rules] = SERVICE[s];
    out[s] = { holds: what, held: s === "ugc-photo-video",
      rules: ["mistakes-of-agents", "review-bar", ...rules], segments:
      Object.fromEntries(SEGMENTS.map((g) => [g, {
        holds: HOLDS[g], when: WHEN[g] }])) };
  }
  return out;
}

export const STEPS = {
  make: ["rules", "craft", "taste"],
  review: ["rules", "review-bar", "taste"],
  plan: ["rules", "order-steps"],
  study: ["rules", "studies"],
  all: ["rules"],
};

// A rule inside a shared file that binds one service only: the door
// leaves its item out of every other service's prefix (LEDGER 4tz).
export const SCOPED = [
  { file: "docs/standards/ui-bans-3.md", item: "- 135 and 4rn:",
    services: ["website"],
    why: "the concept pick and its 5-minute window are the website's" },
  { file: "docs/standards/ui-bans-3.md", item: "- 131 and 4rk:",
    services: ["website"], why: "the link to another service's chat" },
];

/** The segments a step reads by retrieval (top passages), by kind. */
export const RETRIEVE = {
  make: ["craft", "taste", "studies"],
  review: ["review-bar", "taste", "studies"],
  plan: ["craft", "studies"],
  study: ["studies", "taste"],
};
