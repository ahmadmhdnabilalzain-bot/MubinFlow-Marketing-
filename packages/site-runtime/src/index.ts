export {
  chooseTier, detectEnv, hasWebgl, isRtl, pixelRatioCap,
  smoothScrollAllowed, type Env, type Tier, type TierChoice,
} from "./capabilities";
export {
  SCALE, TokenRefused, checkTokens, makeTokens, tokensCss,
  type PairCheck, type TokenInput, type TokenSet,
} from "./tokens";
export {
  effectiveMode, groupByTop, hasArabic, isCursive, splitElement,
  splitGraphemes, splitWords, type Split, type SplitMode,
} from "./split-text";
export { startSmoothScroll, type Smooth } from "./smooth-scroll";
export { HIDE_CSS, reveal, slideFrom, type RevealOptions } from "./reveal";
export {
  enhanceLinks, supportsViewTransitions, transitionCss, withTransition,
} from "./transitions";
export {
  FRAGMENT, VERTEX, gradientCss, mountShaderBg, type ShaderBg,
} from "./shader-bg";
export { mountHero, type Hero, type HeroOptions } from "./hero3d";

// WR3: interaction blocks
export {
  clamp, damp, formatPercent, magnetPull, progressOf, tiltAngles,
  type Box, type Vec,
} from "./interact/math";
export {
  frameLoop, makeBudget, type Budget, type Loop,
} from "./interact/budget";
export {
  cursorWanted, mountCursor, type Cursor, type CursorOptions,
} from "./interact/cursor";
export {
  HOVER_FRAG, HOVER_VERT, distortWanted, mountHoverDistort,
  type HoverDistort,
} from "./interact/hover-distort";
export {
  mountPageTransitions, pageTransitionCss, slideSign,
  type Direction, type PageTransitions,
} from "./interact/page-transition";
export {
  mountPreloader, type Preloader, type PreloaderOptions,
} from "./interact/preloader";
export {
  TONES, mountSound, peakGain, soundSupported, type Sound, type SoundOptions,
  type Tone,
} from "./interact/sound";
export {
  mountTilt, tiltWanted, type Tilt, type TiltOptions,
} from "./interact/tilt";
