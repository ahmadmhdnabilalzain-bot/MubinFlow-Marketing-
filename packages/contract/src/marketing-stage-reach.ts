import type { MarketingEntry } from "./marketing-entry";
import type { MarketingArtifactId } from "./marketing-org";
import {
  MARKETING_COMMUNITY_RULES_HEADER,
  MARKETING_COMMUNITY_RULES_SECTIONS,
  MarketingCommunityRules,
} from "./marketing-art-community-rules";
import {
  MARKETING_ENGAGEMENT_LOG_HEADER,
  MARKETING_ENGAGEMENT_LOG_SECTIONS,
  MarketingEngagementLog,
} from "./marketing-art-engagement-log";
import {
  MARKETING_SEO_AUDIT_HEADER,
  MARKETING_SEO_AUDIT_SECTIONS,
  MarketingSeoAudit,
} from "./marketing-art-seo-audit";
import {
  MARKETING_KEYWORD_MAP_HEADER,
  MARKETING_KEYWORD_MAP_SECTIONS,
  MarketingKeywordMap,
} from "./marketing-art-keyword-map";
import {
  MARKETING_SEO_CHANGE_SET_HEADER,
  MARKETING_SEO_CHANGE_SET_SECTIONS,
  MarketingSeoChangeSet,
} from "./marketing-art-seo-change-set";
import {
  MARKETING_PUBLISHING_LOG_HEADER,
  MARKETING_PUBLISHING_LOG_SECTIONS,
  MarketingPublishingLog,
} from "./marketing-art-publishing-log";
import {
  MARKETING_TREND_WATCH_HEADER,
  MARKETING_TREND_WATCH_SECTIONS,
  MarketingTrendWatch,
} from "./marketing-art-trend-watch";

// Artifact ids that belong in this map:
// community-rules, publishing-log, engagement-log, seo-audit, keyword-map,
// seo-change-set, trend-watch.
/** Artifact id -> its entry (schema, sections, header) for this stage. */
export const MARKETING_STAGE_REACH = {
  "community-rules": {
    schema: MarketingCommunityRules,
    sections: MARKETING_COMMUNITY_RULES_SECTIONS,
    header: MARKETING_COMMUNITY_RULES_HEADER,
  },
  "publishing-log": {
    schema: MarketingPublishingLog,
    sections: MARKETING_PUBLISHING_LOG_SECTIONS,
    header: MARKETING_PUBLISHING_LOG_HEADER,
  },
  "engagement-log": {
    schema: MarketingEngagementLog,
    sections: MARKETING_ENGAGEMENT_LOG_SECTIONS,
    header: MARKETING_ENGAGEMENT_LOG_HEADER,
  },
  "seo-audit": {
    schema: MarketingSeoAudit,
    sections: MARKETING_SEO_AUDIT_SECTIONS,
    header: MARKETING_SEO_AUDIT_HEADER,
  },
  "keyword-map": {
    schema: MarketingKeywordMap,
    sections: MARKETING_KEYWORD_MAP_SECTIONS,
    header: MARKETING_KEYWORD_MAP_HEADER,
  },
  "seo-change-set": {
    schema: MarketingSeoChangeSet,
    sections: MARKETING_SEO_CHANGE_SET_SECTIONS,
    header: MARKETING_SEO_CHANGE_SET_HEADER,
  },
  "trend-watch": {
    schema: MarketingTrendWatch,
    sections: MARKETING_TREND_WATCH_SECTIONS,
    header: MARKETING_TREND_WATCH_HEADER,
  },
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
