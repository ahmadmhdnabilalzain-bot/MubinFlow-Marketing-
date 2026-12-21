// The page the checks open in Chromium: the layout elements.
import { mountKit } from "../kit-page";
import { CSS_EL_CARDS, CSS_EL_FADE, CSS_EL_NAV, LAYOUT_ELEMENTS }
  from "./index";

mountKit(LAYOUT_ELEMENTS, CSS_EL_NAV + CSS_EL_CARDS + CSS_EL_FADE);
