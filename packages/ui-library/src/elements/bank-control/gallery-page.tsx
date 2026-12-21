// The page the checks open in Chromium: the control elements.
import { CSS_STAGE } from "../bank/stage";
import { mountKit } from "../kit-page";
import { CONTROL_ELEMENTS, CSS_CONTROL_REDUCED, CSS_FIELDS,
  CSS_SWITCHES } from "./index";

mountKit(CONTROL_ELEMENTS, CSS_STAGE + CSS_SWITCHES + CSS_FIELDS
  + CSS_CONTROL_REDUCED);
