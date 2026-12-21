// Rotating phrase flip and split-flap board (capability TX06, TX07).
export { manualClock, realClock, type Clock, type ManualClock } from "./clock";
export {
  cycleBeats, flipSign, mountRotator, nextIndex, turn,
  type Beat, type RotateOptions, type Rotator,
} from "./rotate";
export {
  boardDir, boardText, cellsOf, DEFAULT_CHARSET, flapPlan, flapSteps,
  mountFlapBoard, settleTime,
  type ColumnPlan, type FlapBoard, type FlapOptions,
} from "./flap";
