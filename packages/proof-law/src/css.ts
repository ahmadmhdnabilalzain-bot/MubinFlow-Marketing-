import { ARTICLE_CSS, EXPERTISE_CSS } from "./css-article";
import { RESET, TYPE, fontCss, tokenCss } from "./css-base";
import { GRID, PARTS, SHELL } from "./css-layout";
import { MOTION } from "./css-motion";

/** The whole stylesheet. `fontRoot` is the path to the fonts folder. */
export function siteCss(fontRoot: string): string {
  return [fontCss(fontRoot), tokenCss(), RESET, TYPE, GRID, SHELL, PARTS,
    ARTICLE_CSS, EXPERTISE_CSS, MOTION].join("\n");
}
