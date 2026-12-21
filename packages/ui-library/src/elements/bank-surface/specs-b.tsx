import { bank, type Row } from "../bank/make";
import { AVATARS, CALLOUT, CRUMBS, LIST, QUOTE, STAT, TIMELINE }
  from "./kinds";

const S: Row[] = [
  ["st-plain", "Plain figure", "calm,precise", "A large figure over "
    + "its label."],
  ["st-accent", "Marked figure", "bold,calm", "A band of accent "
    + "under the figure."],
  ["st-rule", "Ruled figure", "editorial,precise", "A heavy rule "
    + "above."],
  ["st-edge", "Edge figure", "editorial,bold", "An accent bar on the "
    + "start edge."],
  ["st-box", "Boxed figure", "calm,precise", "A card around it."],
  ["st-inline", "Inline figure", "precise,calm", "The figure and "
    + "label on one line."],
  ["st-small", "Small figure", "quiet,precise", "A smaller figure "
    + "for dense rows."],
  ["st-huge", "Huge figure", "bold,editorial", "A hero-sized figure."],
  ["st-flip", "Label first", "editorial,quiet", "The label above "
    + "the figure."],
  ["st-tonal", "Tonal figure", "calm,quiet", "On a tint."],
  ["st-dark", "Ink figure", "bold,editorial", "On the strongest ink."],
];
const Q: Row[] = [
  ["qt-bar", "Bar quote", "editorial,calm", "An accent bar on the "
    + "start edge."],
  ["qt-mark", "Mark quote", "editorial,playful", "A large drawn "
    + "quotation mark."],
  ["qt-box", "Boxed quote", "calm,quiet", "On a grey panel."],
  ["qt-tonal", "Tonal quote", "calm,precise", "On a faint accent "
    + "tint."],
  ["qt-rule", "Ruled quote", "editorial,precise", "A heavy rule "
    + "above."],
  ["qt-plain", "Plain quote", "quiet,calm", "Body size, no "
    + "decoration."],
  ["qt-large", "Large quote", "bold,editorial", "A pull quote."],
  ["qt-indent", "Indented quote", "editorial,quiet", "Set in from "
    + "the start."],
  ["qt-lined", "Lined quote", "quiet,editorial", "A hairline under "
    + "the words."],
];
const O: Row[] = [
  ["co-bar", "Bar note", "editorial,calm", "An accent bar on the "
    + "start edge."],
  ["co-tonal", "Tonal note", "calm,quiet", "On a faint tint."],
  ["co-outline", "Outline note", "quiet,precise", "A hairline box."],
  ["co-dot", "Dot note", "calm,precise", "A dot leads the title."],
  ["co-top", "Top rule note", "editorial,precise", "An accent rule "
    + "above."],
  ["co-ink", "Ink note", "bold,editorial", "On the strongest ink."],
  ["co-dashed", "Dashed note", "playful,quiet", "A dashed outline."],
  ["co-soft", "Soft note", "calm,playful", "Generous corners and "
    + "padding."],
  ["co-lift", "Raised note", "calm,editorial", "Lifted by a soft "
    + "shadow."],
];
const I: Row[] = [
  ["ls-dot", "Dot list", "calm,precise", "Round markers."],
  ["ls-dash", "Dash list", "editorial,quiet", "Short dashes."],
  ["ls-square", "Square list", "precise,editorial", "Square markers."],
  ["ls-tick", "Tick list", "calm,precise", "Drawn ticks."],
  ["ls-num", "Numbered list", "editorial,precise", "Numbers in the "
    + "accent."],
  ["ls-ring", "Ring list", "quiet,calm", "Open rings."],
  ["ls-plus", "Plus list", "playful,precise", "Plus signs."],
  ["ls-rows", "Ruled list", "editorial,quiet", "Rows split by "
    + "hairlines."],
  ["ls-pad", "Padded list", "calm,playful", "Each line on its own "
    + "panel."],
];
const R: Row[] = [
  ["bc-slash", "Slash breadcrumbs", "editorial,quiet", "Steps split "
    + "by slashes."],
  ["bc-chevron", "Chevron breadcrumbs", "precise,calm", "Steps "
    + "split by drawn chevrons."],
  ["bc-dot", "Dot breadcrumbs", "quiet,calm", "Steps split by dots."],
  ["bc-pill", "Pill breadcrumbs", "playful,calm", "The current step "
    + "sits in a pill."],
  ["bc-under", "Underline breadcrumbs", "editorial,precise", "An "
    + "accent line under the current step."],
  ["bc-boxed", "Boxed breadcrumbs", "precise,editorial", "Each step "
    + "in a hairline box."],
];
const A: Row[] = [
  ["av-stack", "Stacked people", "calm,playful", "Initials that "
    + "overlap."],
  ["av-gap", "Spaced people", "calm,precise", "Initials in a row."],
  ["av-square", "Square people", "editorial,precise", "Squared "
    + "initials."],
  ["av-ink", "Ink people", "bold,editorial", "Light initials on ink."],
  ["av-tonal", "Tonal people", "calm,quiet", "Initials on a tint."],
];
const T: Row[] = [
  ["tl-dot", "Dot timeline", "calm,precise", "Filled dots on a line."],
  ["tl-ring", "Ring timeline", "quiet,editorial", "Open rings."],
  ["tl-square", "Square timeline", "editorial,precise", "Square "
    + "markers."],
  ["tl-dash", "Dashed timeline", "playful,quiet", "A dashed line."],
  ["tl-small", "Small timeline", "quiet,precise", "Small markers."],
  ["tl-ink", "Ink timeline", "bold,editorial", "Ink markers."],
];

export const SURFACE_B = [...bank(STAT, S), ...bank(QUOTE, Q),
  ...bank(CALLOUT, O), ...bank(LIST, I), ...bank(CRUMBS, R),
  ...bank(AVATARS, A), ...bank(TIMELINE, T)];
