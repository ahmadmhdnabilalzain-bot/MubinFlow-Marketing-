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
  "order-steps": "The steps of an order, who does what, the hand-offs, "
    + "and the owner rules in force that govern the service",
};
const WHEN = {
  rules: "Always: carried whole on every call of the service",
  craft: "Before making: how the work is done and by whom",
  taste: "Before choosing a direction, and when judging taste",
  studies: "When you need an example or a rival's move to check",
  "review-bar": "Before handing over, and when reviewing others",
  "order-steps": "When planning, moving or reporting on an order",
};
const UI = ["ui-bans", "ui-bans-2", "ui-bans-3", "ui-bans-judge"];
const SERVICE = {
  website: ["websites and web apps", [...UI, "seo-geo-bans",
    "seo-geo-rubric", "ambition-copy", "seo-geo-answer-blocks"]],
  "logo-and-identity": ["logos, business cards, signatures, stamps",
    [...UI, "logo-bans", "card-bans"]],
  "social-content": ["social media content creation and scheduling (4un)",
    [...UI,
    "ambition-copy", "seo-geo-bans"]],
  "seo-geo": ["SEO, GEO and related services", ["seo-geo-bans",
    "seo-geo-rubric", "ambition-copy", "seo-geo-answer-blocks"]],
  "social-campaigns": ["paid ads campaign management on every ad platform,"
    + " with replies to comments and DMs (4uo)", [...UI,
    "ambition-copy"]],
  "ugc-photo-video": ["UGC, photography, videography (held)", UI],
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
// leaves its item out of every other service's prefix, and the copies
// of the other services do not carry it (LEDGER 4tz). Website-only items
// are those of a page in a browser: its header, scroll, forms, fonts,
// markup, loading and its tests.
const WEB = ["website"];
const item = (file, text, why) => ({ file: `docs/standards/${file}.md`,
  item: text, services: WEB, why });
const U3 = (n, why) => item("ui-bans-3", `${n}. `, why);
const BROWSER = "page in a browser";
export const SCOPED = [
  item("ui-bans-3", "- 135 and 4rn:",
    "the concept pick and its 5-minute window are the website's"),
  item("ui-bans-3", "- 131 and 4rk:", "the link to another service's chat"),
  item("ui-bans-3", "- 67 against", "WebGL scenes on a page"),
  item("ui-bans-3", "- 102, 112, 117", "UI interactions and page reveals"),
  item("ui-bans-3", "- 106 against", "state rings in a screen"),
  item("ui-bans-3", "- 180 real devices", "browser engines and devices"),
  item("ui-bans-3", "- 190 Stripe", "the hosted checkout of a site"),
  ...[[7, "sticky headers"], [13, "the hamburger menu"],
    [15, "horizontal page overflow"], [16, "cookie banner and bars"],
    [17, "fixed-pixel containers"], [18, "footers"],
    [20, "safe-area insets"], [52, "page-load flashes"],
    [55, "browser focus rings"], [56, "focus indicators"],
    [71, "image file weight"], [72, "image width and height"],
    [92, "favicons"], [93, "touch icons and share cards"],
    [97, "select dropdowns"], [103, "scroll-jacking"],
    [104, "layout-triggering CSS"], [107, "reduced-motion settings"],
    [108, "scroll-triggered animation"], [109, "parallax"],
    [117, "preloader curtains"], [119, "scroll listeners"],
    [120, "hover-only interaction"], [121, "input placeholders"],
    [122, "form data"], [123, "form errors"], [124, "field validation"],
    [125, "passwords"], [126, "sign-up fields"], [127, "hidden pricing"],
    [128, "dark patterns"], [129, "the Back button"],
    [130, "scroll position"], [131, "new tabs"], [132, "clickable rows"],
    [133, "tap targets"], [134, "destructive buttons"],
    [135, "confirmation steps"], [137, "disabled submit buttons"],
    [138, "infinite scroll"], [139, "multi-column forms"],
    [140, "asking twice"], [157, "newsletter popups"], [159, "404 pages"],
    [161, "layout shift"], [162, "render blocking"], [163, "100vh"],
    [164, "directional CSS"], [165, "font weights loaded"],
    [166, "scroll behind modals"], [167, "console clutter"],
    [168, "client-side spinners"], [169, "slow networks"],
    [170, "long strings"], [171, "Escape key"], [172, "focus traps"],
    [174, "semantic landmarks"], [175, "hover tooltips"],
    [176, "compression"], [177, "session timeouts"],
    [178, "secrets in the frontend"], [179, "deep links"],
    [180, "real device testing"], [182, "landing page badges"],
    [190, "embeds"]].map(([n, w]) => U3(n, `${BROWSER}: ${w}`)),
  ...["NO Default Scrollbars", "NO Broken RTL Mirroring",
    "NO Jumping Numbers", "NO Abrupt Page Jumps", "NO Dead Clicks",
    "NO Default SaaS Admin Boilerplate"].map((t) => item("ui-bans",
    `- ${t}`, `${BROWSER}: ${t.slice(3)}`)),
  ...["- Never ship a component library's defaults",
    "- Every state is designed:", "- No layout shift. Focus, hover",
    "- Favicon, app icon, social share image", "- Website and app previews",
    "- Ambient and decorative elements:", "- The stock landing template",
    "- Every block fading up on scroll"].map((t) => item("ui-bans-2", t,
    `${BROWSER}: ui`)),
  item("ui-bans-2", "1. Any <svg> larger", "inline SVG in page code"),
  item("ui-bans-2", "3. Any flat light-mode card", "our app and previews"),
];

/** The segments a step reads by retrieval (top passages), by kind. */
export const RETRIEVE = {
  make: ["craft", "taste", "studies"],
  review: ["review-bar", "taste", "studies"],
  plan: ["craft", "studies"],
  study: ["studies", "taste"],
};

/** Craft files named for one service's work go to that service's pack
 * holders (LEDGER 4tw): `folders` apply it; `except` lists files kept
 * whole in every service that holds their pack (4tx). */
export const BY_NAME = { folders: ["skills", "docs/standards"],
  except: [] };
