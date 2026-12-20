// The pack rules of the knowledge map, derived from the owner's own
// files (LEDGER 4on): org/pack-services.json says which services each
// pack serves, org/pack-file-services.json which files of a pack serve
// only some. The map follows them; a test holds the map to them.
import fs from "node:fs";
import path from "node:path";

export const SERVICES = ["website", "logo-and-identity", "social-content",
  "seo-geo", "social-campaigns", "ugc-photo-video"];
const W = "website", L = "logo-and-identity", S = "social-content";
const G = "seo-geo", C = "social-campaigns", U = "ugc-photo-video";

// The service ids of 4on (org/services.json) as pool services.
export const ALIASES = { website: W, conversion: W, "logo-identity": L,
  "organic-social": S, "search-optimisation": G, "search-keywords": G,
  paid: C, "paid-social": C, "paid-search": C, "email-and-messaging": C,
  ugc: U, photography: U, videography: U };
export const IGNORE = ["always", "agency-only", "standalone"];

// Packs that also serve UGC, photography and videography (held): the
// packs that make or finish pictures, films and sound.
export const UGC_PACKS = ["blender", "colourist", "compositor",
  "design-foundations", "elevenlabs", "ffmpeg", "film-editor",
  "film-producer", "gemini", "generation-specialist", "higgsfield",
  "media-generation", "motion-design", "platform-specs", "sound-designer",
  "video-editing", "video-production", "_bridge", "explainer-default",
  "explainer-engaging", "explainer-high-energy", "lottiefiles-motion-design",
  "product-launch-motion", "sound-effects"];

const json = (root, f) => JSON.parse(fs.readFileSync(path.join(root, f),
  "utf8"));

/** The pool services of one 4on row ("all" or a list of ids). */
export function resolve(row, aliases = ALIASES, ignore = IGNORE) {
  if (row === "all") return [...SERVICES];
  const ids = row.filter((x) => !ignore.includes(x))
    .map((x) => aliases[x] ?? x);
  return SERVICES.filter((s) => ids.includes(s));
}

/** { pack: [services] } from 4on, with UGC added for its packs. */
export function packServices(root, ugc = UGC_PACKS) {
  const out = {};
  for (const [id, row] of Object.entries(json(root,
    "org/pack-services.json").packs)) {
    const s = resolve(row);
    out[id] = ugc.includes(id) && !s.includes(U)
      ? SERVICES.filter((x) => x === U || s.includes(x)) : s;
  }
  return out;
}

const REVIEW = new Set(["quality-reviewer", "judge-standards"]);
/** The folder of a pack: an external pack sits under skills/external. */
export const dirOf = (id, root) => fs.existsSync(path.join(root, "skills",
  id)) ? `skills/${id}` : `skills/external/${id}`;

/** One rule per pack, and one per scoped file (4on, file level). */
export function packRules(root) {
  const ps = packServices(root), rules = [];
  for (const [id, services] of Object.entries(ps)) {
    rules.push({ match: dirOf(id, root), services: services.length
      === SERVICES.length ? "all" : services,
    ...(REVIEW.has(id) ? { segment: "review-bar" } : {}) });
  }
  const files = json(root, "org/pack-file-services.json").packs;
  for (const [id, rows] of Object.entries(files)) {
    for (const row of rows) {
      for (const f of row.files) {
        rules.push({ match: `${dirOf(id, root)}/${f}`,
          services: resolve(row.services),
          ...(REVIEW.has(id) ? { segment: "review-bar" } : {}) });
      }
    }
  }
  return rules;
}
