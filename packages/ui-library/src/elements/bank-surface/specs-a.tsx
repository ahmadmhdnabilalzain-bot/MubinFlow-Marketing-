import { bank, type Row } from "../bank/make";
import { BADGE, CARD, DIVIDER, SURFACE } from "./kinds";

const C: Row[] = [
  ["cd-flat", "Flat card", "quiet,calm", "A grey panel with no edge."],
  ["cd-hair", "Hairline card", "editorial,quiet", "A clear panel on "
    + "a hairline."],
  ["cd-raised", "Raised card", "calm,precise", "Lifted off the page "
    + "by a soft shadow."],
  ["cd-sunk", "Sunken card", "calm,quiet", "Pressed into the page."],
  ["cd-lift", "Lifting card", "calm,playful", "Rises four pixels on "
    + "hover."],
  ["cd-ring", "Ringing card", "precise,calm", "An accent ring on "
    + "hover."],
  ["cd-fill", "Filling card", "calm,quiet", "A tint rises on hover."],
  ["cd-shift", "Shifting card", "playful,bold", "A solid shadow "
    + "follows on hover."],
  ["cd-edge", "Edge card", "editorial,bold", "An accent bar on the "
    + "start edge."],
  ["cd-bar-grow", "Growing bar card", "editorial,precise", "A top "
    + "bar grows across on hover."],
  ["cd-cut", "Cut-corner card", "editorial,bold", "One corner cut "
    + "off."],
  ["cd-stack", "Stacked card", "playful,editorial", "A second sheet "
    + "sits behind."],
  ["cd-ink", "Ink card", "bold,editorial", "Light words on the "
    + "strongest ink."],
  ["cd-tint", "Tinted card", "calm,precise", "A faint accent tint "
    + "with an accent hairline."],
  ["cd-quiet", "Quiet card", "quiet,editorial", "No panel at all, "
    + "only the words."],
  ["cd-dash", "Dashed card", "playful,quiet", "A dashed outline."],
  ["cd-arrow", "Arrow card", "precise,calm", "An arrow appears by "
    + "the link on hover."],
  ["cd-title", "Underlined title card", "editorial,quiet", "The "
    + "title is underlined on hover."],
  ["cd-wide", "Roomy card", "calm,editorial", "Extra padding, "
    + "fills its container."],
  ["cd-tight", "Compact card", "precise,quiet", "Less padding for "
    + "dense lists."],
  ["cd-round", "Soft card", "calm,playful", "Generous corners and "
    + "padding."],
  ["cd-split", "Split card", "editorial,precise", "A header band and "
    + "a body."],
];
const S: Row[] = [
  ["sf-grid", "Grid surface", "precise,editorial", "A fine square "
    + "grid."],
  ["sf-dots", "Dot surface", "calm,playful", "A field of small dots."],
  ["sf-lines", "Diagonal lines", "editorial,quiet", "Thin diagonal "
    + "lines."],
  ["sf-rows", "Ruled rows", "editorial,quiet", "Horizontal rules, "
    + "like lined paper."],
  ["sf-cols", "Ruled columns", "precise,quiet", "Vertical rules."],
  ["sf-check", "Checker surface", "playful,bold", "A soft checker."],
  ["sf-hatch", "Cross-hatch", "editorial,precise", "Two sets of "
    + "diagonal lines."],
  ["sf-rings", "Ring surface", "calm,editorial", "Concentric rings "
    + "from the centre."],
  ["sf-paper", "Graph paper", "precise,editorial", "A fine grid with "
    + "a larger one over it."],
  ["sf-plus", "Plus grid", "precise,quiet", "A field of small "
    + "crosses."],
  ["sf-bands", "Tonal bands", "calm,editorial", "Wide bands of "
    + "tint."],
  ["sf-tiles", "Tile surface", "playful,calm", "Square tiles with "
    + "a gap."],
  ["sf-fade", "Fading dots", "calm,quiet", "Dots that fade toward "
    + "the end."],
  ["sf-vignette", "Vignette", "calm,quiet", "Edges darkened a "
    + "little."],
  ["sf-spot", "Spot surface", "calm,editorial", "A soft pool of "
    + "accent at the top."],
  ["sf-corner", "Corner surface", "editorial,bold", "A pool of "
    + "accent in one corner."],
  ["sf-zig", "Zigzag surface", "playful,bold", "A zigzag band."],
  ["sf-drift", "Drifting lines", "calm,quiet", "Diagonal lines that "
    + "drift slowly."],
  ["sf-ink", "Ink surface", "bold,editorial", "A dot grid on the "
    + "strongest ink."],
  ["sf-plain", "Plain surface", "quiet,calm", "Only a tint."],
];
const B: Row[] = [
  ["bd-solid", "Solid badge", "bold,precise", "A filled label."],
  ["bd-outline", "Outline badge", "quiet,precise", "A ringed label."],
  ["bd-tonal", "Tonal badge", "calm,quiet", "A tinted label."],
  ["bd-dot", "Dot badge", "calm,precise", "A drawn dot leads the "
    + "words."],
  ["bd-square", "Square badge", "editorial,precise", "A small "
    + "radius."],
  ["bd-ink", "Ink badge", "bold,editorial", "The strongest ink."],
  ["bd-ghost", "Ghost badge", "quiet,calm", "Plain words with a "
    + "faint wash."],
  ["bd-tag", "Tag badge", "playful,editorial", "A tag shape with a "
    + "pointed end."],
  ["bd-under", "Underlined badge", "editorial,quiet", "An accent "
    + "line under the words."],
  ["bd-edge", "Edge badge", "editorial,bold", "A bar at the start "
    + "edge."],
  ["bd-double", "Double ring badge", "playful,precise", "Two "
    + "hairlines."],
  ["bd-lift", "Raised badge", "calm,playful", "A card-like label."],
  ["bd-large", "Large badge", "bold,calm", "A roomier label."],
  ["bd-live", "Live badge", "calm,precise", "A turning ring marks "
    + "something live."],
];
const D: Row[] = [
  ["dv-hair", "Hairline", "quiet,editorial", "One thin rule."],
  ["dv-thick", "Thick rule", "bold,editorial", "A four pixel rule."],
  ["dv-dashed", "Dashed rule", "playful,quiet", "A dashed rule."],
  ["dv-dotted", "Dotted rule", "playful,calm", "A dotted rule."],
  ["dv-double", "Double rule", "editorial,precise", "Two thin rules."],
  ["dv-fade", "Fading rule", "calm,quiet", "A rule that fades at "
    + "both ends."],
  ["dv-word", "Rule with a word", "editorial,calm", "A short word "
    + "set into the rule."],
  ["dv-bar", "Short bar", "bold,editorial", "A short accent bar."],
  ["dv-ticks", "Ticked rule", "precise,editorial", "A rule marked "
    + "like a ruler."],
  ["dv-start", "Accent start", "editorial,precise", "A hairline with "
    + "an accent start."],
  ["dv-steps", "Stepped rule", "precise,bold", "A rule in dashes "
    + "of two lengths."],
  ["dv-ink", "Ink rule", "bold,precise", "A two pixel rule in ink."],
];

export const SURFACE_A = [...bank(CARD, C), ...bank(SURFACE, S),
  ...bank(BADGE, B), ...bank(DIVIDER, D)];
