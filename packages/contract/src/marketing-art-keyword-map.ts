import { z } from "zod";
import { IsoDate, Lang, text } from "./primitives";
import {
  MarketingMeasure,
  marketingOrNotApplicable,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingHasArabic } from "./marketing-fields-b5";
import { marketingArtifact } from "./marketing-envelope";
import {
  MARKETING_PATH_CHARS, MARKETING_URL_CHARS, boundedText,
} from "./marketing-bounds";

const ClusterId = z.string().regex(/^C\d+$/);

const Variant = z.strictObject({
  term: text(1, 120),
  gloss: text(1, 200).optional(),
}).superRefine((v, ctx) => {
  if (marketingHasArabic(v.term) && v.gloss === undefined) {
    ctx.addIssue({ code: "custom", path: ["gloss"],
      message: "an Arabic variant carries an English gloss" });
  }
});

const Cluster = z.strictObject({
  id: ClusterId,
  headTerm: text(1, 120),
  language: z.enum(["english", "arabic", "both"]),
  intent: z.enum([
    "informational", "commercial", "transactional", "navigational", "local",
  ]),
  volume: MarketingMeasure,
});

const Difficulty = z.strictObject({
  id: ClusterId,
  value: z.number().int().min(1).max(5),
  signal: text(1, 80),
  score: marketingOrNotApplicable(z.number()),
});

const Target = z.strictObject({
  id: ClusterId,
  targetUrl: z.string().regex(/^(https?:\/\/\S+|\/\S*)$/),
  action: z.enum(["optimise", "create", "merge", "leave"]),
});

const Ranking = z.strictObject({
  id: ClusterId,
  resultsPage: text(1, 200),
  positionNow: z.union([z.number().int().min(1), z.literal("none")]),
  trend: z.enum(["up", "flat", "down"]),
});

const Scope = marketingSection({
  market: text(1, 120),
  languages: z.array(Lang).min(1),
  dataSources: marketingTable(z.strictObject({
    tool: text(1, 120),
    exportDate: IsoDate,
    note: text(1, 200),
    files: z.array(boundedText(1, MARKETING_PATH_CHARS, "path")),
  }), { min: 1 }),
  sharedTopTenUrls: z.number().int().min(1).max(10),
  excluded: marketingTable(z.strictObject({
    term: text(1, 200),
    reason: text(1, 300),
  })),
});

const Clusters = marketingSection({
  clusters: marketingTable(Cluster, { min: 1 }),
  variants: marketingTable(z.strictObject({
    id: ClusterId,
    variants: z.array(Variant).min(1),
  }), { min: 1 }),
  difficulty: marketingTable(Difficulty, { min: 1 }),
  targets: marketingTable(Target, { min: 1 }),
  results: marketingTable(Ranking, { min: 1 }),
});

const Pair = z.strictObject({
  urlA: boundedText(1, MARKETING_URL_CHARS, "url"),
  urlB: boundedText(1, MARKETING_URL_CHARS, "url"),
  winner: text(1, 200),
  action: text(1, 200),
});

/** The body of the keyword map, one key per template section. */
export const MarketingKeywordMapBody = z.strictObject({
  scopeAndMethod: Scope,
  clusters: Clusters,
  cannibalisation: z.union([
    marketingTable(Pair, { min: 1 }),
    z.strictObject({ notApplicable: text(1, 300) }),
  ]),
  notPursued: marketingTable(z.strictObject({
    clusterOrTerm: text(1, 200),
    reason: text(1, 300),
  })),
});
export type MarketingKeywordMapBody = z.infer<typeof MarketingKeywordMapBody>;

/** The whole keyword map: frame and body. */
export const MarketingKeywordMap = marketingArtifact(
  "keyword-map", MarketingKeywordMapBody,
).superRefine((doc, ctx) => {
  const { clusters } = doc.body.clusters;
  const ids = clusters.map((c) => c.id);
  const set = new Set(ids);
  if (set.size !== ids.length) {
    ctx.addIssue({ code: "custom", path: ["body", "clusters", "clusters"],
      message: "each cluster id appears once" });
  }
  const same = (key: "variants" | "difficulty" | "targets" | "results") => {
    const got = doc.body.clusters[key].map((r) => r.id).sort().join();
    if (got !== [...ids].sort().join()) {
      ctx.addIssue({ code: "custom", path: ["body", "clusters", key],
        message: "one row for each cluster id" });
    }
  };
  same("variants");
  same("difficulty");
  same("targets");
  same("results");
});
export type MarketingKeywordMap = z.infer<typeof MarketingKeywordMap>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_KEYWORD_MAP_SECTIONS = {
  "Scope and method": "scopeAndMethod",
  "Clusters": "clusters",
  "Cannibalisation": "cannibalisation",
  "Not pursued": "notPursued",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_KEYWORD_MAP_HEADER = [] as const;
