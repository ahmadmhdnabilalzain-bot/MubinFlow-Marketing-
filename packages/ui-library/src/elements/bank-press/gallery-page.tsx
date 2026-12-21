// The page the checks open in Chromium: the press elements.
import { mountKit } from "../kit-page";
import { CSS_BTN_A, CSS_BTN_B, CSS_LINKS, CSS_PRESS_BASE,
  CSS_PRESS_REDUCED, PRESS_ELEMENTS } from "./index";

mountKit(PRESS_ELEMENTS, CSS_PRESS_BASE + CSS_BTN_A + CSS_BTN_B
  + CSS_LINKS + CSS_PRESS_REDUCED);
