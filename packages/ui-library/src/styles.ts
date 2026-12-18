import { CSS_BASE } from "./css/base";
import { CSS_HERO } from "./css/hero";
import { CSS_NAV } from "./css/nav";
import { CSS_PRICING } from "./css/pricing";
import { CSS_PROOF } from "./css/proof";
import { CSS_FEATURES } from "./css/features";
import { CSS_FORMS } from "./css/forms";
import { CSS_FOOTER } from "./css/footer";
import { CSS_GALLERY } from "./css/gallery";
import { CSS_NUMBERS } from "./css/numbers";
import { CSS_FLOW } from "./css/flow";
import { CSS_CTA } from "./css/cta";
import { CSS_CARDS } from "./css/cards";
import { CSS_OVERLAY } from "./css/overlay";
import { CSS_LAYOUT } from "./css/layout";
import { CSS_MENUS } from "./css/menus";

/** Every style the components need, as one string. */
export const MARKETING_CSS = [CSS_BASE, CSS_HERO, CSS_NAV, CSS_PRICING,
  CSS_PROOF, CSS_FEATURES, CSS_FORMS, CSS_FOOTER, CSS_GALLERY,
  CSS_NUMBERS, CSS_FLOW, CSS_CTA, CSS_CARDS, CSS_OVERLAY,
  CSS_LAYOUT, CSS_MENUS].join("\n");
