// The standards of a judged piece (LEDGER 4oi): what the judge scores
// a piece on, written once so that the maker, the reviewers and the
// judge work from the same words. The block holds the aspects of the
// piece's kind with their definitions (read from the aspects the
// contract keeps, so a new aspect flows in by itself), the floor
// guidelines it is marked on, the picture-fit rule (LEDGER 4og) and the
// names of the references it is judged beside.
import {
  marketingAspectsOf, type MarketingFloorAspect,
} from "./marketing-floor-aspects";
import {
  marketingReferencesOf, type MarketingFloorPieceKind,
} from "./marketing-floor-all";

/** What each aspect asks of a piece, in the judge's own words. A new
 * aspect cannot be added without its definition: the type refuses. */
export const MARKETING_ASPECT_DEFINITIONS: Record<MarketingFloorAspect,
  string> = {
  copy: "the words and their voice: a hook and one idea, no buzzword "
    + "headline, an active call to action, proof never invented",
  imagery: "quality of the picture, 3D and film, and its fit to the "
    + "business and subject the copy names",
  type: "type families, scale and rhythm",
  colour: "the palette and how it combines: ground, text, accent, "
    + "contrast",
  layout: "grid, hierarchy, section order and spacing",
  motion: "load, scroll, hover and transitions, from the film",
  icons: "the icon set: weight, style and consistency",
  texture: "surface, grain and depth",
  templates: "repeated formats and how far they avoid a template look",
  menus: "the desktop and phone menu, the footer and the way to the "
    + "action",
  interaction: "buttons, links, forms and their states",
  forms: "fields, labels, errors and their states",
  arabic: "right-to-left text set well, in the same quality as English; "
    + "scored only when the order holds Arabic",
  speed: "how fast it loads, from the measured figures",
  phone: "the phone experience as a whole",
};

/** The picture-fit rule (LEDGER 4og): a judge fails a piece that
 * breaks it, whatever its other scores. */
export const MARKETING_PICTURE_FIT_RULE = "Every picture shows the "
  + "business and the subject its own copy names, as a customer of that "
  + "business would expect to see it. A picture of another business, or "
  + "of something the copy does not speak of, fails the piece whatever "
  + "its other scores.";

const WIDTH = 78;

/** A line broken at spaces to the width; each further line is indented
 * two spaces, so the block reads the same in a prompt and in a file. */
function wrapLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  for (const w of line.split(" ")) {
    if (cur !== "" && cur.length + 1 + w.length > WIDTH) {
      out.push(cur); cur = `  ${w}`;
    } else cur = cur === "" ? w : `${cur} ${w}`;
  }
  return [...out, cur];
}

export type MarketingStandardsIn = {
  kind: MarketingFloorPieceKind;
  /** The floor guidelines the piece is marked on, met or not met. */
  guidelines?: readonly { id: string; sentence: string }[];
  /** For a judge, which is blind: the references are not named, or
   * its task would say whose each candidate is. The rest is the same. */
  blind?: boolean;
};

/** Floor checks that only a web page can meet or fail: a post, a logo
 * or an email is never marked on them. */
const WEB_ONLY = new RegExp("^((nav|interact|speed|phone|layout|motion)-|"
  + "(type-body-size|type-size-jump|colour-one-action|colour-pictures-carry|"
  + "content-proof-near-offer|content-price-terms)$)");
const WEB_KINDS: readonly string[] = ["page", "card-page", "concept"];
/** A bare logo has no page, photograph or headline: it is judged by its
 * own aspects, never by those floor checks or the picture-fit rule. */
const NOT_A_LOGO = /^(img|type|colour|content)-/;

/** The one block of standards for a kind of piece. Maker, reviewer and
 * judge prompts all carry exactly this text. */
export function marketingStandardsBlock(i: MarketingStandardsIn): string {
  const aspects = marketingAspectsOf(i.kind).map((a) =>
    `- ${a}: ${MARKETING_ASPECT_DEFINITIONS[a]}`);
  const guides = (i.guidelines ?? []).filter((g) =>
    (WEB_KINDS.includes(i.kind) || !WEB_ONLY.test(g.id))
    && !(i.kind === "logo" && NOT_A_LOGO.test(g.id))).map((g) =>
    `- ${g.id}: ${g.sentence}`);
  const refs = marketingReferencesOf(i.kind).map((r) => r.id);
  return [`STANDARDS for a piece of kind ${i.kind}: the judge scores it `
    + "on these; work to them from the start.",
  "Aspects, each scored against the best reference:", ...aspects,
  ...(guides.length === 0 ? [] : ["Floor guidelines, each met or not "
    + "met:", ...guides]),
  ...(i.kind === "logo" ? []
    : [`Picture fit: ${MARKETING_PICTURE_FIT_RULE}`]),
  ...(i.blind === true ? []
    : [`References it is judged beside: ${refs.join(", ")}.`])]
    .flatMap(wrapLine).join("\n");
}
