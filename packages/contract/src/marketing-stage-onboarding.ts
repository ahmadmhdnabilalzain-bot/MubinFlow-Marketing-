import type { MarketingEntry } from "./marketing-entry";
import type { MarketingArtifactId } from "./marketing-org";
import {
  MARKETING_CLIENT_BRIEF_SECTIONS,
  MarketingClientBrief,
} from "./marketing-art-client-brief";
import {
  MARKETING_ACCESS_CHECKLIST_HEADER,
  MARKETING_ACCESS_CHECKLIST_SECTIONS,
  MarketingAccessChecklist,
} from "./marketing-art-access-checklist";
import {
  MARKETING_ONBOARDING_PACK_HEADER,
  MARKETING_ONBOARDING_PACK_SECTIONS,
  MarketingOnboardingPack,
} from "./marketing-art-onboarding-pack";
import {
  MARKETING_RESOURCE_CONFIRMATION_HEADER,
  MARKETING_RESOURCE_CONFIRMATION_SECTIONS,
  MarketingResourceConfirmation,
} from "./marketing-art-resource-confirmation";
import {
  MARKETING_ARABIC_BRAND_SHEET_HEADER,
  MARKETING_ARABIC_BRAND_SHEET_SECTIONS,
  MarketingArabicBrandSheet,
} from "./marketing-art-arabic-brand-sheet";
import {
  MARKETING_PROPOSAL_HEADER,
  MARKETING_PROPOSAL_SECTIONS,
  MarketingProposal,
} from "./marketing-art-proposal";

// Artifact ids that belong in this map:
// proposal, client-brief, access-checklist, onboarding-pack,
// resource-confirmation, arabic-brand-sheet.
/** Artifact id -> its entry (schema, sections, header) for this stage. */
export const MARKETING_STAGE_ONBOARDING = {
  "proposal": {
    schema: MarketingProposal,
    sections: MARKETING_PROPOSAL_SECTIONS,
    header: MARKETING_PROPOSAL_HEADER,
  },
  "access-checklist": {
    schema: MarketingAccessChecklist,
    sections: MARKETING_ACCESS_CHECKLIST_SECTIONS,
    header: MARKETING_ACCESS_CHECKLIST_HEADER,
  },
  "onboarding-pack": {
    schema: MarketingOnboardingPack,
    sections: MARKETING_ONBOARDING_PACK_SECTIONS,
    header: MARKETING_ONBOARDING_PACK_HEADER,
  },
  "resource-confirmation": {
    schema: MarketingResourceConfirmation,
    sections: MARKETING_RESOURCE_CONFIRMATION_SECTIONS,
    header: MARKETING_RESOURCE_CONFIRMATION_HEADER,
  },
  "arabic-brand-sheet": {
    schema: MarketingArabicBrandSheet,
    sections: MARKETING_ARABIC_BRAND_SHEET_SECTIONS,
    header: MARKETING_ARABIC_BRAND_SHEET_HEADER,
  },
  "client-brief": {
    schema: MarketingClientBrief,
    sections: MARKETING_CLIENT_BRIEF_SECTIONS,
    header: [],
  },
} as const satisfies Partial<Record<MarketingArtifactId, MarketingEntry>>;
