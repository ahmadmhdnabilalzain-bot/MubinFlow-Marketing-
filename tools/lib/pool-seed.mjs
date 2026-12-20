// The first content of org/knowledge-map.json (LEDGER 4tw, 4tx): which
// services each source serves. After the first build the file is hand-
// kept; `node tools/build-pool.mjs --reseed` writes this seed over its
// `sources` again. Packs follow org/pack-services.json (4on), their
// scoped files org/pack-file-services.json; order steps pool-steps.mjs.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SERVICES, packRules } from "./pool-packs.mjs";
import { stepRules } from "./pool-steps.mjs";

export { SERVICES };
export const SEGMENTS = ["rules", "craft", "taste", "studies",
  "review-bar", "order-steps"];

const W = "website", L = "logo-and-identity", S = "social-content";
const G = "seo-geo", C = "social-campaigns", U = "ugc-photo-video";
const ALL = "all";
const std = (n, services, segment) => ({ match: `docs/standards/${n}`,
  services, ...(segment ? { segment } : {}) });
const VIS = [W, L, S, C, U];

/** The owner's rule files and the ledger, carried in every service. */
const OWNER = [
  // the ledger first, whole while it is small enough, else its digest
  { match: "LEDGER.md", services: ALL, segment: "rules", first: true,
    inline: "if-under", max: 120 * 1024 },
  { match: "docs/ledger/rules-in-force.md", services: ALL,
    segment: "rules", first: true, inline: "if-over", of: "LEDGER.md",
    max: 120 * 1024 },
  { match: "org/mistakes-of-agents.json", services: ALL,
    segment: "rules", inline: false },
  { match: "org/product-names.json", services: ALL, segment: "rules" },
  { match: "org/copy-gate.json", services: ALL, segment: "rules",
    inline: false },
  { match: "org/pre-make.json", services: ALL, segment: "rules",
    inline: false },
  { match: "org/gen-models.json", services: VIS, segment: "rules",
    inline: false },
  { match: "org/cd-rubric.json", services: ALL, segment: "review-bar" },
  { match: "org/service-scope.json", services: ALL,
    segment: "order-steps", inline: false },
  { match: "skills/client-onboarding/frameworks/scope-and-rounds",
    services: ALL, segment: "order-steps", inline: true },
];

const MATRIX_ALL = ["account-manager", "arabic-editor", "client-onboarding",
  "costing-analyst", "creative-director", "gulf-reader",
  "managing-director", "operations-manager", "project-manager",
  "quality-reviewer"];

const STANDARDS = [
  std("ui-bans", VIS, "rules"), std("logo-bans", [L], "rules"),
  std("seo-geo-bans", [G, W, S], "rules"),
  std("seo-geo-answer-blocks", [G, W], "rules"),
  std("product-policy", ALL, "rules"), std("quality-bar", ALL, "rules"),
  // our own app's look (4qu) leaves the website and campaigns rules
  std("app-design", [W, C], "studies"),
  std("creative-director-matrix-part-2", ALL, "rules"),
  // a sheet of how videos are studied, not a rule of the services
  std("video-sheets", [U, S], "studies"),
  ({ ...std("hand-offs", ALL, "order-steps"), inline: true }),
  std("automated-review", ALL, "review-bar"),
  std("skill-matrix-logo", [L], "craft"),
  std("skill-matrix-business-kit-designer", [L], "craft"),
  std("skill-matrix-web", [W], "craft"), std("skill-matrix-app", [W, C],
    "craft"),
  std("skill-matrix-seo-specialist", [G, W], "craft"),
  std("skill-matrix-social-media-manager", [S, C], "craft"),
  std("skill-matrix-community-manager", [S, C], "craft"),
  std("skill-matrix-film-editor", [U], "craft"),
  std("skill-matrix-sound-designer", [U], "craft"),
  std("skill-matrix-generation-specialist", [W, S, U, L], "craft"),
  std("skill-matrix-compositor", [S, U], "craft"),
  std("skill-matrix-colourist", [W, L, S, U], "craft"),
  std("skill-matrix-copywriter", [W, S, G, C], "craft"),
  std("skill-matrix-cro-specialist", [W], "craft"),
  std("skill-matrix-graphic-designer", [L, S, C], "craft"),
  std("skill-matrix-ppc-specialist", [C], "craft"),
  std("skill-matrix-performance-lead", [C], "craft"),
  std("skill-matrix-crm-email-specialist", [C], "craft"),
  std("skill-matrix-trend-analyst", [S, C], "craft"),
  std("skill-matrix-app-marketing", [W, C], "craft"),
  std("skill-matrix-marketing-analyst", [G, C], "craft"),
  std("skill-matrix-marketing-strategist", [C, S], "craft"),
  ...MATRIX_ALL.map((n) => std(`skill-matrix-${n}`, ALL, "craft")),
  std("card-bans", [L], "rules"),
  // the judges' rubric is opened by judge seats, not inlined (4ty)
  std("ui-bans-judge", VIS, "review-bar"),
  std("judge-standards.md", ALL, "review-bar"),
  std("knowledge-pack", ALL, "craft"), std("external-skills", ALL, "craft"),
  std("fixture-clients", ALL, "studies"),
  std("app-design-study", [W, C], "studies"),
];

const LIBRARY = [
  { match: "skills/external", services: [U, W, S] },
  { match: "skills/taste/library/cards", services: [L] },
  { match: "skills/taste/library/logos", services: [L] },
  { match: "skills/taste/library/social", services: [S, C] },
  { match: "skills/taste/library/websites", services: [W] },
  { match: "docs/research/ai-film", services: [U], segment: "studies" },
  { match: "docs/research/media-repos", services: [U, S],
    segment: "studies" },
  { match: "docs/research", services: ALL, segment: "studies" },
  { match: "docs/references", services: [L, W], segment: "studies" },
  { match: "docs/benchmarks", services: [W, L, S, C], segment: "studies" },
];

/** Every rule of the map's `sources`, from the owner's files. */
export function seedSources(root) {
  return [...packRules(root), ...stepRules(root), ...OWNER, ...LIBRARY,
    ...STANDARDS];
}

const REPO = path.join(path.dirname(fileURLToPath(import.meta.url)),
  "..", "..");
export const SOURCES = seedSources(REPO);
