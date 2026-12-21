import { bank, type Row } from "../bank/make";
import { LOADER, TEXT } from "./kinds";

const L: Row[] = [
  ["ld-ring", "Turning ring", "calm,precise", "A ring with one bright "
    + "arc."],
  ["ld-arc", "Two-arc ring", "calm,editorial", "Two bright quarters "
    + "of a ring."],
  ["ld-twin", "Twin rings", "precise,editorial", "Two rings turning "
    + "against each other."],
  ["ld-tri", "Triple rings", "bold,precise", "Three nested rings."],
  ["ld-dash", "Dashed ring", "playful,quiet", "A dashed ring turning "
    + "slowly."],
  ["ld-half", "Open ring", "calm,quiet", "A ring with a gap."],
  ["ld-dots", "Rising dots", "playful,calm", "Three dots that rise in "
    + "turn."],
  ["ld-fade", "Fading dots", "quiet,calm", "Three dots that fade in "
    + "turn."],
  ["ld-grow", "Growing dots", "playful,precise", "Three dots that "
    + "swell in turn."],
  ["ld-type", "Typing dots", "quiet,precise", "Three dots that blink "
    + "in steps, as when someone writes."],
  ["ld-chase", "Chasing squares", "editorial,precise", "Four small "
    + "squares that light in turn."],
  ["ld-bars", "Stretching bars", "precise,bold", "Four bars that "
    + "stretch in turn."],
  ["ld-wave", "Wave bars", "playful,bold", "Five bars in a wave."],
  ["ld-rows", "Thick bars", "bold,playful", "Three wide bars."],
  ["ld-slide", "Sliding line", "quiet,precise", "A short line that "
    + "crosses a rail."],
  ["ld-pill", "Pacing pill", "playful,calm", "A pill that paces "
    + "along a rail."],
  ["ld-orbit", "Orbit", "calm,editorial", "Two dots going round."],
  ["ld-square", "Turning square", "editorial,bold", "A square that "
    + "turns by quarters."],
  ["ld-diamond", "Turning diamond", "editorial,precise", "A diamond "
    + "that turns."],
  ["ld-grid", "Fading grid", "precise,editorial", "Nine tiles that "
    + "fade in waves."],
  ["ld-corners", "Corner dots", "playful,precise", "Four dots that "
    + "step round the corners."],
  ["ld-clock", "Clock", "editorial,quiet", "Two hands on a ring."],
  ["ld-pendulum", "Pendulum", "calm,editorial", "A weight swinging "
    + "on a line."],
  ["ld-morph", "Morphing shape", "playful,bold", "A circle that "
    + "turns into a square and back."],
  ["ld-sweep", "Sweep", "quiet,editorial", "A band of light sweeps "
    + "a tray."],
  ["ld-ticks", "Ticks", "precise,quiet", "Eight ticks that light in "
    + "turn."],
  ["ld-big", "Large ring", "bold,calm", "The ring at fifty-six pixels."],
];
const T: Row[] = [
  ["tx-rise", "Words rise", "calm,editorial", "Each word rises into "
    + "place."],
  ["tx-fade", "Words fade in", "quiet,calm", "Each word fades in."],
  ["tx-drop", "Words drop", "playful,calm", "Each word drops in from "
    + "above."],
  ["tx-slide", "Words slide", "editorial,precise", "Each word slides "
    + "in from the reading start."],
  ["tx-zoom", "Words zoom", "bold,playful", "Each word grows from "
    + "small."],
  ["tx-blur", "Words focus", "calm,editorial", "Each word comes out "
    + "of blur."],
  ["tx-mask", "Words unmask", "editorial,bold", "Each word is "
    + "revealed from the top."],
  ["tx-wipe", "Words wipe", "bold,precise", "Each word is wiped in "
    + "from the reading start."],
  ["tx-turn", "Words turn", "playful,editorial", "Each word turns "
    + "upright."],
  ["tx-swing", "Words swing", "playful,bold", "Each word swings up "
    + "from its baseline."],
  ["tx-grow", "Words grow", "bold,playful", "Each word grows tall "
    + "from its baseline."],
  ["tx-late", "Slow reveal", "quiet,editorial", "Words arrive one by "
    + "one, a beat apart."],
  ["tx-quick", "Quick reveal", "precise,calm", "Words arrive almost "
    + "at once."],
  ["tx-type", "Typed line", "precise,editorial", "The line is "
    + "uncovered in steps, as if typed."],
  ["tx-line", "Words underlined", "editorial,precise", "A line is "
    + "drawn under each word."],
  ["tx-mark", "Words highlighted", "playful,bold", "A highlight is "
    + "drawn behind each word."],
  ["tx-strike", "Words struck", "editorial,playful", "A line is "
    + "drawn through each word."],
  ["tx-hover", "Words lift on hover", "playful,calm", "The word "
    + "under the pointer lifts and darkens."],
  ["tx-accent", "Words take the accent", "calm,precise", "The word "
    + "under the pointer takes the accent."],
  ["tx-weight", "Words gain weight", "editorial,quiet", "The word "
    + "under the pointer turns bold."],
  ["tx-dim", "Words dim", "quiet,editorial", "All dim except the "
    + "word under the pointer."],
  ["tx-shift", "Words alternate", "playful,editorial", "Words "
    + "move up and down in turn on hover."],
  ["tx-cycle", "Ink cycle", "quiet,calm", "The strongest ink passes "
    + "from word to word, forever."],
];

export const MOTION_ELEMENTS = [...bank(LOADER, L), ...bank(TEXT, T)];
