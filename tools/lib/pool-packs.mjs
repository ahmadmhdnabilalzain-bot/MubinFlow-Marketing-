// The pack rules of the knowledge map, derived from the owner's own
// files (LEDGER 4on): org/pack-services.json says which services each
// pack serves, org/pack-file-services.json which files of a pack serve
// only some. The map follows them; a test holds the map to them.
import fs from "node:fs";
import path from "node:path";

export const SERVICES = ["website", "logo-and-identity", "social-content",
  "seo-geo", "social-campaigns", "pictures-and-video"];
const W = "website", L = "logo-and-identity", S = "social-content";
const G = "seo-geo", C = "social-campaigns", U = "pictures-and-video";

// The service ids of 4on (org/services.json) as pool services.
export const ALIASES = { website: W, "logo-identity": L,
  "organic-social": S, "search-optimisation": G, "search-keywords": G,
  paid: C, "paid-social": C, "paid-search": C };
export const IGNORE = ["always"];

// Packs that also serve pictures and video (held): the packs that make
// or finish pictures, films and sound.
export const PICTURE_PACKS = ["blender", "colour-grading", "compositing",
  "design-foundations", "elevenlabs", "ffmpeg", "film-editor",
  "film-producer", "gemini", "generation-specialist",
  "media-generation", "motion-design", "platform-specs", "sound-design",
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

/** { pack: [services] } from 4on, plus pictures and video. */
export function packServices(root, held = PICTURE_PACKS) {
  const out = {};
  for (const [id, row] of Object.entries(json(root,
    "org/pack-services.json").packs)) {
    const s = resolve(row);
    out[id] = held.includes(id) && !s.includes(U)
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
