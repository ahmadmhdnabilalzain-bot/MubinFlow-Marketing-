import { bank, type Row } from "../bank/make";
import { BUTTON, CHIP, LINK } from "./kinds";

const B: Row[] = [
  ["btn-solid", "Solid button", "bold,precise", "The plain filled action."],
  ["btn-outline", "Outline button", "precise,quiet", "A ring that fills "
    + "softly on hover."],
  ["btn-tonal", "Tonal button", "calm,quiet", "A tinted fill, quieter "
    + "than solid."],
  ["btn-ghost", "Ghost button", "quiet,calm", "Text alone; a wash "
    + "appears on hover."],
  ["btn-lift", "Lifting button", "calm,playful", "Rises two pixels with "
    + "a soft shadow."],
  ["btn-press", "Pressing button", "precise,playful", "Sinks slightly "
    + "when pressed."],
  ["btn-plate", "Plate button", "playful,bold", "A solid plate behind "
    + "that closes on press."],
  ["btn-sink", "Sinking button", "calm,precise", "An inset shadow shows "
    + "the press."],
  ["btn-pill", "Pill button", "playful,calm", "Fully rounded and wide."],
  ["btn-square", "Square button", "editorial,precise", "Sharp corners "
    + "for a strict page."],
  ["btn-dashed", "Dashed button", "playful,quiet", "A dashed edge that "
    + "turns firm on hover."],
  ["btn-ring", "Ringed button", "precise,calm", "A gap and a ring appear "
    + "on hover."],
  ["btn-hero", "Hero button", "bold,editorial", "Larger, for the one "
    + "action of a hero."],
  ["btn-fill-start", "Fill from the start", "bold,precise", "A fill "
    + "sweeps in from the reading start."],
  ["btn-fill-up", "Fill upward", "bold,playful", "A fill rises from "
    + "the bottom edge."],
  ["btn-fill-down", "Fill downward", "bold,playful", "A fill drops from "
    + "the top edge."],
  ["btn-fill-centre", "Fill from the centre", "bold,calm", "A circle "
    + "of fill opens from the middle."],
  ["btn-fill-slant", "Slanted fill", "bold,editorial", "A slanted fill "
    + "slides across."],
  ["btn-underline", "Underline button", "editorial,quiet", "A bar grows "
    + "under the label."],
  ["btn-arrow", "Arrow button", "precise,calm", "An arrow follows the "
    + "label and nudges on hover."],
  ["btn-arrow-reveal", "Arrow reveal", "precise,playful", "The arrow "
    + "slides in on hover."],
  ["btn-split", "Split button", "bold,precise", "The label, then a "
    + "cap with the arrow."],
  ["btn-swap-up", "Label swap upward", "editorial,playful", "The label "
    + "rolls up and is replaced."],
  ["btn-swap-down", "Label swap downward", "editorial,playful", "The "
    + "label rolls down and is replaced."],
  ["btn-shine", "Shine button", "bold,calm", "A soft band of light "
    + "crosses on hover."],
  ["btn-stripes", "Striped button", "playful,bold", "Diagonal stripes "
    + "drift on hover."],
  ["btn-dots", "Dotted button", "playful,precise", "A fine dot grid "
    + "fades in on hover."],
  ["btn-brackets", "Bracket button", "editorial,precise", "Two corner "
    + "marks draw in on hover."],
  ["btn-offset", "Offset button", "playful,editorial", "A second layer "
    + "slides out behind."],
  ["btn-plus", "Plus button", "playful,precise", "A drawn plus that "
    + "turns a quarter."],
  ["btn-dot", "Dot button", "calm,precise", "A small mark that grows "
    + "on hover."],
  ["btn-busy", "Busy button", "precise,calm", "Shows a turning ring "
    + "while work runs."],
  ["btn-done", "Done button", "calm,quiet", "Shows a drawn tick once "
    + "the work is done."],
  ["btn-quiet", "Quiet button", "quiet,calm", "A low-key action for "
    + "secondary steps."],
  ["btn-block", "Full-width button", "precise,bold", "Fills its "
    + "container, for forms and cards."],
  ["btn-hairline", "Hairline button", "calm,editorial", "A card-like "
    + "button on a hairline."],
];

const L: Row[] = [
  ["lnk-grow", "Underline grows", "editorial,calm", "A bar grows from "
    + "the start edge."],
  ["lnk-centre", "Underline from the centre", "editorial,precise", "A "
    + "bar opens from the middle."],
  ["lnk-rest", "Resting underline", "quiet,calm", "A faint underline "
    + "firms up on hover."],
  ["lnk-thick", "Thickening underline", "bold,editorial", "A thin "
    + "line thickens on hover."],
  ["lnk-strike", "Strike through", "playful,editorial", "A line draws "
    + "through the words."],
  ["lnk-over", "Overline", "editorial,precise", "A bar draws above the "
    + "words."],
  ["lnk-highlight", "Highlight behind", "playful,bold", "A highlight "
    + "fills behind the words."],
  ["lnk-block", "Block fill", "bold,precise", "A solid block rises "
    + "behind and flips the colour."],
  ["lnk-dotted", "Dotted to solid", "quiet,playful", "A dotted line "
    + "turns solid."],
  ["lnk-fade", "Colour fade", "quiet,calm", "Soft grey that darkens."],
  ["lnk-accent", "Accent turn", "calm,precise", "The words take the "
    + "accent on hover."],
  ["lnk-nudge", "Nudge", "playful,calm", "The link moves four pixels "
    + "toward the reading end."],
  ["lnk-arrow", "Arrow link", "precise,calm", "A trailing arrow that "
    + "nudges."],
  ["lnk-arrow-pop", "Arrow appears", "precise,playful", "The arrow "
    + "fades in on hover."],
  ["lnk-bracket", "Bracket link", "editorial,precise", "Brackets "
    + "close in around the words."],
  ["lnk-swap", "Word swap", "editorial,playful", "The words roll and "
    + "return in the accent."],
  ["lnk-weight", "Weight shift", "editorial,quiet", "The weight rises "
    + "on hover."],
  ["lnk-chip", "Link chip", "playful,calm", "A pill that fills on "
    + "hover."],
  ["lnk-index", "Indexed link", "editorial,precise", "A number leads "
    + "the link and takes the accent."],
  ["lnk-long", "Long underline", "bold,editorial", "The bar runs past "
    + "the words."],
];

const C: Row[] = [
  ["chip-plain", "Plain chip", "quiet,precise", "A ringed filter that "
    + "fills when on."],
  ["chip-fill", "Filled chip", "bold,precise", "Grey when off, accent "
    + "when on."],
  ["chip-tonal", "Tonal chip", "calm,quiet", "A tinted fill with an "
    + "accent ring when on."],
  ["chip-check", "Chip with tick", "precise,calm", "A tick draws in "
    + "when on."],
  ["chip-dot", "Chip with dot", "calm,quiet", "A dot takes the accent "
    + "when on."],
  ["chip-underline", "Underline chip", "editorial,quiet", "A tab-like "
    + "filter with a bar when on."],
  ["chip-square", "Square chip", "editorial,precise", "Small radius "
    + "for a strict page."],
  ["chip-ghost", "Ghost chip", "quiet,calm", "No ring until hovered "
    + "or on."],
  ["chip-lift", "Lifting chip", "playful,calm", "Rises on hover."],
  ["chip-ring", "Ringed chip", "precise,calm", "An accent ring when "
    + "on."],
];

export const PRESS_ELEMENTS = [...bank(BUTTON, B), ...bank(LINK, L),
  ...bank(CHIP, C)];
