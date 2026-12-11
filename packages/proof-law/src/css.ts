import { ARTICLE_CSS, EXPERTISE_CSS, LEDGER_CSS } from "./css-article";
import { RESET, TYPE, fontCss, tokenCss } from "./css-base";
import { GRID, PARTS, SHELL } from "./css-layout";
import { MOTION, REDLINE_CSS } from "./css-motion";

/** The whole stylesheet. `fontRoot` is the path to the fonts folder. */
export function siteCss(fontRoot: string): string {
  return [fontCss(fontRoot), tokenCss(), RESET, TYPE, GRID, SHELL, PARTS,
    ARTICLE_CSS, EXPERTISE_CSS, LEDGER_CSS, REDLINE_CSS, MOTION].join("\n");
}
