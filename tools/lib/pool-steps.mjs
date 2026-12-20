// Order steps of the knowledge map (LEDGER 4tz, 4rw, 4gl): what an
// order does, step by step, carried whole by every call of the service
// that owns the step; the other services that hold the pack list it.
import fs from "node:fs";
import path from "node:path";
import { SERVICES, packServices, dirOf } from "./pool-packs.mjs";

const W = "website", L = "logo-and-identity", S = "social-content";
const G = "seo-geo", C = "social-campaigns", U = "ugc-photo-video";

// The pack card and the playbooks that open, present, round, hand over.
const STEP = ["(^|/)SKILL\\.md$|/playbooks/",
  "[^/]*(open|kickoff|brief|present|",
  "route|concept|field|round|revision|",
  "hand-?over|accept|deliver|approv|",
  "schedule|calendar|order|step|plan)",
  "[^/]*\\.md$"];

/** Whose order a pack's steps are: inline there, listed elsewhere. */
export const OWNERS = { "logo-designer": [L], "business-kit-designer": [L],
  "web-developer": [W], "website-guide": [W], "seo-specialist": [G, W],
  "ai-search": [G, W], "social-media-manager": [S, C], zernio: [C],
  "marketing-strategist": [C], "video-production": [U, S],
  "film-producer": [U], "film-editor": [U] };

// 4rw/4gl: planning and scheduling are the campaigns' steps (the content
// package does not post); making the pieces is the content service's.
const M = "skills/marketing-strategist/playbooks/";
const P = "skills/social-media-manager/playbooks/";
export const FILE_OWNERS = {
  [`${M}annual-plan-360.md`]: [C], [`${M}journey-channel-plan.md`]: [C],
  [`${M}win-plan.md`]: [C], [`${M}product-concept.md`]: [C],
  [`${M}team-briefing.md`]: [C], [`${P}schedule-and-publish.md`]: [C],
  [`${P}monthly-calendar.md`]: [C],
  [`${P}carousel-and-thumbnail-brief.md`]: [S],
  [`${P}video-brief.md`]: [S] };

/** A website order file: an order step of the website service only. */
export const WEB_ORDER = /(^|\/)(website|site)-order[^/]*\.md$/;
const WEB_ORDER_FILES = ["skills/industry-playbooks/website-order.md",
  "skills/copywriter/playbooks/website-order-copy-run.md",
  "skills/seo-specialist/playbooks/site-order-seo-brief.md"];

const seat = (services, owners) => {
  const all = SERVICES.filter((s) => services.includes(s)
    || owners.includes(s));
  const rest = all.filter((s) => !owners.includes(s));
  return { services: all, ...(rest.length ? { in: Object.fromEntries(
    rest.map((s) => [s, { inline: false }])) } : {}) };
};

/** The order-step rules: a pattern rule per pack, a rule per file whose
 * owner differs from its pack's, and the website order files. */
export function stepRules(root) {
  const ps = packServices(root), rules = [];
  for (const [id, owners] of Object.entries(OWNERS)) {
    rules.push({ match: dirOf(id, root), pattern: STEP,
      segment: "order-steps", inline: true,
      ...seat(ps[id] ?? [], owners) });
  }
  for (const [file, owners] of Object.entries(FILE_OWNERS)) {
    const id = file.split("/")[1];
    rules.push({ match: file, segment: "order-steps", inline: true,
      ...seat([...ps[id], ...(OWNERS[id] ?? [])], owners) });
  }
  for (const file of WEB_ORDER_FILES) {
    const id = file.split("/")[1];
    const others = (ps[id] ?? []).filter((s) => s !== W);
    rules.push({ match: file, services: ps[id],
      ...(id === "seo-specialist" ? { inline: true } : {}),
      in: Object.fromEntries(others.map((s) => [s, { segment: "craft",
        inline: false }])) });
  }
  return rules;
}

/** Whether a file exists, for the checks of the rules above. */
export const exists = (root, rel) => fs.existsSync(path.join(root, rel));
