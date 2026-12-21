// The page the checks open in Chromium: the motion elements.
import { CSS_STAGE } from "../bank/stage";
import { mountKit } from "../kit-page";
import { CSS_LOADERS, CSS_TEXT, MOTION_ELEMENTS } from "./index";

mountKit(MOTION_ELEMENTS, CSS_STAGE + CSS_LOADERS + CSS_TEXT);
