import { bank, type Row } from "../bank/make";
import { CHECK, FIELD, PROGRESS, RADIO, SEGMENT, SLIDER, TOGGLE }
  from "./kinds";

const T: Row[] = [
  ["tg-round", "Round switch", "calm,precise", "The familiar pill and "
    + "round knob."],
  ["tg-square", "Square switch", "editorial,precise", "A squared track "
    + "and knob."],
  ["tg-slim", "Slim switch", "quiet,editorial", "A thin rail with a "
    + "large knob on it."],
  ["tg-thick", "Thick switch", "bold,playful", "A taller track that is "
    + "easy to hit."],
  ["tg-outline", "Outline switch", "quiet,precise", "An empty track "
    + "that fills its ring when on."],
  ["tg-contrast", "Contrast switch", "bold,precise", "Turns the "
    + "strongest ink when on."],
  ["tg-tonal", "Tonal switch", "calm,quiet", "A tinted track and an "
    + "accent knob."],
  ["tg-flat", "Flat switch", "quiet,calm", "The track stays; only the "
    + "knob takes the accent."],
  ["tg-dot", "Dot switch", "precise,quiet", "A small round knob in a "
    + "roomy track."],
  ["tg-stretch", "Stretching switch", "playful,calm", "The knob "
    + "stretches while pressed."],
  ["tg-ring", "Ringed switch", "calm,editorial", "The knob wears a "
    + "ring in the track's colour."],
  ["tg-tick", "Tick switch", "precise,calm", "A drawn tick shows on "
    + "the knob when on."],
  ["tg-notch", "Notched switch", "editorial,precise", "A centre notch "
    + "marks the track."],
  ["tg-wide", "Wide switch", "bold,calm", "A long track with a "
    + "short throw."],
  ["tg-big", "Large switch", "bold,precise", "A large squared switch."],
];
const C: Row[] = [
  ["ck-square", "Square tick box", "precise,calm", "The plain box with "
    + "a drawn tick."],
  ["ck-round", "Round tick box", "playful,calm", "A circular box."],
  ["ck-thick", "Heavy tick", "bold,playful", "A tick drawn with a "
    + "thick stroke."],
  ["ck-outline", "Outline tick box", "quiet,editorial", "Keeps its "
    + "ring; only the tick is accent."],
  ["ck-dark", "Ink tick box", "bold,editorial", "Fills with the "
    + "strongest ink."],
  ["ck-fill", "Filled tick box", "calm,quiet", "A grey box that turns "
    + "accent."],
  ["ck-large", "Large tick box", "bold,playful", "A bigger box for "
    + "touch."],
  ["ck-soft", "Soft tick box", "calm,playful", "A larger corner "
    + "radius."],
  ["ck-minus", "Dash box", "precise,quiet", "A dash instead of a "
    + "tick."],
  ["ck-dot", "Dot box", "quiet,precise", "A dot instead of a tick."],
  ["ck-slide", "Sliding tick", "playful,calm", "The tick drops into "
    + "place."],
  ["ck-ring", "Halo tick box", "calm,editorial", "A soft halo around "
    + "the ticked box."],
];
const R: Row[] = [
  ["rd-dot", "Dot choice", "calm,precise", "A filled round with a "
    + "centre dot."],
  ["rd-ring", "Ring choice", "quiet,editorial", "An open ring with an "
    + "accent dot."],
  ["rd-dark", "Ink choice", "bold,precise", "Fills with the "
    + "strongest ink."],
  ["rd-square", "Square choice", "editorial,precise", "A squared "
    + "mark for a strict page."],
  ["rd-large", "Large choice", "bold,playful", "A bigger mark for "
    + "touch."],
  ["rd-thin", "Thin choice", "quiet,editorial", "A hairline ring."],
  ["rd-tonal", "Tonal choice", "calm,quiet", "A tinted fill with an "
    + "accent dot."],
];
const F: Row[] = [
  ["in-outline", "Outline field", "precise,calm", "A ring that takes "
    + "the accent on focus."],
  ["in-underline", "Underline field", "editorial,quiet", "A single "
    + "line under the text."],
  ["in-filled", "Filled field", "calm,quiet", "A grey fill with a "
    + "bar on focus."],
  ["in-pill", "Pill field", "playful,calm", "A fully rounded field."],
  ["in-square", "Square field", "editorial,precise", "Sharp corners."],
  ["in-soft", "Soft field", "calm,playful", "A large radius, no ring "
    + "at rest."],
  ["in-heavy", "Heavy field", "bold,precise", "A strong ring with a "
    + "halo on focus."],
  ["in-dashed", "Dashed field", "playful,quiet", "A dashed edge that "
    + "firms on focus."],
  ["in-inset", "Inset field", "calm,precise", "Pressed into the page."],
  ["in-lift", "Raised field", "calm,editorial", "A card-like field on "
    + "a soft shadow."],
  ["in-row", "Inline field", "precise,editorial", "The label and the "
    + "field on one line."],
  ["in-bar", "Growing bar field", "editorial,playful", "A bar grows "
    + "under the line on focus."],
  ["in-tint", "Tinted focus field", "calm,quiet", "The field takes a "
    + "tint when focused."],
  ["in-edge", "Edge field", "editorial,bold", "A bar at the start "
    + "edge takes the accent."],
  ["in-quiet", "Quiet field", "quiet,editorial", "No box at all; a "
    + "line appears on focus."],
  ["in-wide", "Full-width field", "precise,calm", "Fills its "
    + "container."],
];
const S: Row[] = [
  ["sg-pill", "Pill segments", "calm,playful", "A tray with a raised "
    + "chosen pill."],
  ["sg-line", "Line segments", "editorial,quiet", "Tab-like options "
    + "with a bar under the chosen."],
  ["sg-fill", "Filled segments", "bold,precise", "The chosen option "
    + "fills with accent."],
  ["sg-joined", "Joined segments", "precise,editorial", "Options "
    + "share one ring, split by lines."],
  ["sg-tonal", "Tonal segments", "calm,quiet", "The chosen option "
    + "takes a tint."],
  ["sg-gap", "Spaced segments", "playful,calm", "Separate options, "
    + "the chosen one ringed."],
  ["sg-dark", "Ink segments", "bold,editorial", "The chosen option "
    + "takes the strongest ink."],
  ["sg-dot", "Dot segments", "quiet,precise", "A dot leads the "
    + "chosen option."],
  ["sg-ghost", "Ghost segments", "quiet,calm", "No ring; the chosen "
    + "option has a wash."],
  ["sg-raise", "Raised segments", "playful,editorial", "The chosen "
    + "option lifts and carries a bar."],
];
const P: Row[] = [
  ["pg-bar", "Standard bar", "calm,precise", "A slim rounded bar."],
  ["pg-thin", "Thin bar", "quiet,editorial", "A four pixel bar."],
  ["pg-thick", "Thick bar", "bold,playful", "A sixteen pixel bar."],
  ["pg-square", "Square bar", "editorial,precise", "No rounding."],
  ["pg-tall", "Tall bar", "bold,precise", "A tall bar with soft "
    + "corners."],
  ["pg-ink", "Ink bar", "bold,editorial", "The strongest ink."],
  ["pg-line", "Line bar", "quiet,editorial", "A line over a hairline."],
  ["pg-stripes", "Striped bar", "playful,bold", "A fill with bands."],
  ["pg-steps", "Stepped bar", "precise,editorial", "A fill cut into "
    + "steps."],
  ["pg-tonal", "Tonal bar", "calm,quiet", "A softer accent fill."],
  ["pg-cap", "Capped bar", "precise,editorial", "A dark cap marks the "
    + "end of the fill."],
  ["pg-hair", "Hairline bar", "quiet,precise", "Two pixels."],
  ["pg-edge", "Edged bar", "editorial,precise", "A small radius."],
  ["pg-soft", "Soft bar", "calm,playful", "A tinted tray, no ring."],
  ["pg-pillbig", "Large pill bar", "playful,bold", "A twenty pixel "
    + "pill."],
  ["pg-rest", "Still bar", "quiet,precise", "Shows its value with no "
    + "movement at all."],
  ["pg-ring", "Ring meter", "calm,precise", "The value as a ring."],
];
const L: Row[] = [
  ["sl-dot", "Round slider", "calm,precise", "A round thumb on a thin "
    + "rail."],
  ["sl-ink", "Ink slider", "bold,editorial", "A thumb in the "
    + "strongest ink."],
  ["sl-square", "Square slider", "editorial,precise", "A squared "
    + "thumb."],
  ["sl-thick", "Thick rail slider", "bold,playful", "An eight pixel "
    + "rail."],
  ["sl-ring", "Ring thumb slider", "calm,editorial", "An open thumb "
    + "with an accent ring."],
  ["sl-bar", "Bar thumb slider", "precise,editorial", "A tall bar "
    + "for a thumb."],
  ["sl-hair", "Hairline slider", "quiet,editorial", "A one pixel rail."],
  ["sl-tonal", "Tonal slider", "calm,quiet", "A tinted rail."],
  ["sl-big", "Large thumb slider", "bold,playful", "A big thumb for "
    + "touch."],
];

export const CONTROL_ELEMENTS = [...bank(TOGGLE, T), ...bank(CHECK, C),
  ...bank(RADIO, R), ...bank(FIELD, F), ...bank(SEGMENT, S),
  ...bank(PROGRESS, P), ...bank(SLIDER, L)];
