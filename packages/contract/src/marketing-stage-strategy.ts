import type { MarketingEntry } from "./marketing-entry";
import type { MarketingArtifactId } from "./marketing-org";
import {
  MARKETING_RESEARCH_DOSSIER_HEADER,
  MARKETING_RESEARCH_DOSSIER_SECTIONS,
  MarketingResearchDossier,
} from "./marketing-art-research-dossier";
import {
  MARKETING_COMPETITOR_WATCH_HEADER,
  MARKETING_COMPETITOR_WATCH_SECTIONS,
  MarketingCompetitorWatch,
} from "./marketing-art-competitor-watch";
import {
  MARKETING_ROADMAP_90D_HEADER,
  MARKETING_ROADMAP_90D_SECTIONS,
  MarketingRoadmap90d,
} from "./marketing-art-roadmap-90d";
import {
  MARKETING_CONTENT_PILLARS_HEADER,
  MARKETING_CONTENT_PILLARS_SECTIONS,
  MarketingContentPillars,
} from "./marketing-art-content-pillars";
import {
  MARKETING_MEASUREMENT_PLAN_HEADER,
  MARKETING_MEASUREMENT_PLAN_SECTIONS,
  MarketingMeasurementPlan,
} from "./marketing-art-measurement-plan";
import {
  MARKETING_BUDGET_ALLOCATION_HEADER,
  MARKETING_BUDGET_ALLOCATION_SECTIONS,
  MarketingBudgetAllocation,
} from "./marketing-art-budget-allocation";
import {
  MARKETING_ARABIC_BRAND_SHEET_HEADER,
  MARKETING_ARABIC_BRAND_SHEET_SECTIONS,
  MarketingArabicBrandSheet,
} from "./marketing-art-arabic-brand-sheet";
import {
  MARKETING_STRATEGY_SECTIONS,
  MarketingStrategy,
} from "./marketing-art-marketing-strategy";

// Artifact ids that belong in this map:
// research-dossier, competitor-watch, marketing-strategy, roadmap-90d,
// content-pillars, measurement-plan, budget-allocation,
// arabic-brand-sheet.
/** Artifact id -> its entry (schema, sections, header) for this stage. */
import {
  MARKETING_WEBSITE_BRIEF_HEADER,
  MARKETING_WEBSITE_BRIEF_SECTIONS,
  MarketingWebsiteBrief,
} from "./marketing-art-website-brief";

export const MARKETING_STAGE_STRATEGY = {
  "arabic-brand-sheet": {
    schema: MarketingArabicBrandSheet,
    sections: MARKETING_ARABIC_BRAND_SHEET_SECTIONS,
    header: MARKETING_ARABIC_BRAND_SHEET_HEADER,
  },
  "research-dossier": {
    schema: MarketingResearchDossier,
    sections: MARKETING_RESEARCH_DOSSIER_SECTIONS,
    header: MARKETING_RESEARCH_DOSSIER_HEADER,
  },
  "competitor-watch": {
    schema: MarketingCompetitorWatch,
    sections: MARKETING_COMPETITOR_WATCH_SECTIONS,
    header: MARKETING_COMPETITOR_WATCH_HEADER,
  },
  "roadmap-90d": {
    schema: MarketingRoadmap90d,
    sections: MARKETING_ROADMAP_90D_SECTIONS,
    header: MARKETING_ROADMAP_90D_HEADER,
  },
  "content-pillars": {
    schema: MarketingContentPillars,
    sections: MARKETING_CONTENT_PILLARS_SECTIONS,
    header: MARKETING_CONTENT_PILLARS_HEADER,
  },
  "measurement-plan": {
    schema: MarketingMeasurementPlan,
    sections: MARKETING_MEASUREMENT_PLAN_SECTIONS,
    header: MARKETING_MEASUREMENT_PLAN_HEADER,
  },
  "budget-allocation": {
    schema: MarketingBudgetAllocation,
    sections: MARKETING_BUDGET_ALLOCATION_SECTIONS,
    header: MARKETING_BUDGET_ALLOCATION_HEADER,
  },
  "marketing-strategy": {
    schema: MarketingStrategy,
    sections: MARKETING_STRATEGY_SECTIONS,
    header: [],
  },
  "website-brief": {
    schema: MarketingWebsiteBrief,
    sections: MARKETING_WEBSITE_BRIEF_SECTIONS,
    header: MARKETING_WEBSITE_BRIEF_HEADER,
  },
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
