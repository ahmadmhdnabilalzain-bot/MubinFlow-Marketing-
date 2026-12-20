export { brandTokens, formats, formatNames, directionOf } from "./tokens";
export type { BrandTokens, BrandInput, Format, Direction } from "./tokens";
export { compose } from "./compose";
export type { Piece, Clip } from "./compose";
export { logoReveal } from "./templates/logo-reveal";
export { kineticType } from "./templates/kinetic-type";
export { lowerThird } from "./templates/lower-third";
export { captions } from "./templates/captions";
export type { Cue } from "./templates/captions";
export { endCard } from "./templates/end-card";
export { renderPiece, writeProject } from "./render";
export { probe, sample, diff, saveFrame } from "./probe";
export {
  walkthrough as marketingWalkthrough,
  walkthroughPlan as marketingWalkthroughPlan,
  type WalkthroughPiece as MarketingWalkthroughPiece,
} from "./templates/walkthrough";
export {
  parseWalkthrough as marketingParseWalkthrough,
  WalkthroughRefused as MarketingWalkthroughRefused,
  type WalkthroughSpec as MarketingWalkthroughSpec,
  type WalkthroughInput as MarketingWalkthroughInput,
  type Rect as MarketingRect,
} from "./walkthrough/spec";
export { deriveCues as marketingDeriveCues } from "./walkthrough/track";
export { renderWalkthrough as marketingRenderWalkthrough }
  from "./walkthrough/render";
export { placeCues as marketingPlaceCues, mixArgs as marketingMixArgs }
  from "./walkthrough/mix";
export {
  refuseCopiedWalkthrough as marketingRefuseCopiedWalkthrough,
  walkthroughText as marketingWalkthroughText,
  type NoteCheck as MarketingNoteCheck,
} from "./walkthrough/notes";
export { postLoop, type PostLoopInput } from "./templates/post-loop";
export {
  makeGif, makeLoopMp4, LOOP_CAP_BYTES,
  type GifOptions, type GifResult, type LoopMp4Options, type LoopMp4Result,
} from "./gif";
