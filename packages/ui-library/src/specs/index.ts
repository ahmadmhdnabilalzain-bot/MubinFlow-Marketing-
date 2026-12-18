import { CARD_SPECS } from "./cards";
import { CTA_SPECS } from "./cta";
import { FEATURE_SPECS } from "./features";
import { FLOW_SPECS } from "./flow";
import { FOOTER_SPECS } from "./footer";
import { FORM_SPECS } from "./forms";
import { GALLERY_SPECS } from "./gallery";
import { HERO_SPECS } from "./hero";
import { MENU_SPECS } from "./menus";
import { NAV_SPECS } from "./nav";
import { NUMBER_SPECS } from "./numbers";
import { PRICING_SPECS } from "./pricing";
import { PROOF_SPECS } from "./proof";
import type { MarketingSpec } from "../spec";

/** Every component's spec, in page order. */
export const MARKETING_SPECS: MarketingSpec[] = [
  ...HERO_SPECS, ...NAV_SPECS, ...PRICING_SPECS, ...PROOF_SPECS,
  ...FEATURE_SPECS, ...FORM_SPECS, ...FOOTER_SPECS, ...GALLERY_SPECS,
  ...NUMBER_SPECS, ...FLOW_SPECS, ...CTA_SPECS, ...CARD_SPECS,
  ...MENU_SPECS,
];
