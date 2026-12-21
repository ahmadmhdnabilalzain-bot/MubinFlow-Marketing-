// The page the checks open in Chromium: the surface elements.
import { CSS_STAGE } from "../bank/stage";
import { mountKit } from "../kit-page";
import { CSS_BLOCKS, CSS_CARDS, CSS_SURFACES, SURFACE_ELEMENTS }
  from "./index";

mountKit(SURFACE_ELEMENTS, CSS_STAGE + CSS_CARDS + CSS_SURFACES
  + CSS_BLOCKS);
