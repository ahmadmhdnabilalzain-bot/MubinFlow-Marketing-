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

// SH1
export {
  SHADERS, buildFragment, buildPost, fallbackCss, fallbackSvg,
  materialSource, mountPass, planPost, shaderById, tierFor,
  type PassHandle, type PassState, type Post, type PostPlan, type PostWant,
  type ShaderSpec,
} from "./shaders";
