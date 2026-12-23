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

// WR1: 3D scenes
export {
  chooseForm, FrameMeter, qualityFor, type Form, type FormChoice, type Quality,
} from "./scenes/form";
export { mountBlock, type Block, type Built, type Ctx } from "./scenes/mount";
export {
  BUDGET, mountTurntable, type TurntableOptions,
} from "./scenes/turntable";
export { mountParticles, type ParticleOptions } from "./scenes/particles";
export { glassSettings, mountGlass, type GlassOptions } from "./scenes/glass";
export {
  DEFAULT_PATH, mountCameraPath, type PathOptions,
} from "./scenes/camera-path";
export { mountGrid, type GridOptions } from "./scenes/grid";
export {
  pathPoint, sectionProgress, withinBudget, type Vec3,
} from "./scenes/math";
export { shapePoints, scatter, type ShapeName } from "./scenes/shapes";
// WR2: scroll and type blocks
export * as scroll from "./scroll";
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
  TONES, mountSound, peakGain, soundSupported, type Sound, type SoundOptions,
  type Tone,
} from "./interact/sound";
export {
  mountTilt, tiltWanted, type Tilt, type TiltOptions,
} from "./interact/tilt";
// SH1
export {
  SHADERS, buildFragment, buildPost, fallbackCss, fallbackSvg,
  materialSource, mountPass, planPost, shaderById, tierFor,
  type PassHandle, type PassState, type Post, type PostPlan, type PostWant,
  type ShaderSpec,
} from "./shaders";
export * as scrollTimeline from "./scroll-timeline";
export * as consent from "./consent";
// web-b post
export * as webBPost from "./web-b/post";
// web-b fluid
export * as webBFluid from "./web-b/fluid";
// web-b clip
export * as webBClip from "./web-b/clip";
export * as webBKtx2 from "./web-b/ktx2";
// web-b atmos
export * as webBAtmos from "./web-b/atmos";
// web-b form
export * as webBForm from "./web-b/form";
// web-b loader
export * as webBLoader from "./web-b/loader";
// web-b msdf
export * as webBMsdf from "./web-b/msdf";
export * as webBKeys from "./web-b/keys";
// web-b screen
export * as webBScreen from "./web-b/screen";
// web-b audio
export * as webBAudio from "./web-b/audio";
// web-b shatter
export * as webBShatter from "./web-b/shatter";
// web-b explode
export * as webBExplode from "./web-b/explode";
// web-b portal
export * as webBPortal from "./web-b/portal";
// web-b strands
export * as webBStrands from "./web-b/strands";
// web-b ar
export * as webBAr from "./web-b/ar";
// web-b alpha
export * as webBAlpha from "./web-b/alpha";
// web-b hls
export * as webBHls from "./web-b/hls";
// fx lanyard
export * as fxLanyard from "./fx/lanyard";
// capc-bg-liquid: metaballs, ferrofluid and masked metal paint
export * as fxBgLiquid from "./fx/bg-liquid";
// R1: the web block catalogue
export {
  checkDescriptor, checkSchema, defaultsOf, validateValue,
  type JsonSchema, type WebBlockBudget, type WebBlockDescriptor,
  type WebBlockKind, type WebNeed,
} from "./web-blocks";
export { WEB_B_BLOCKS } from "./web-b/catalogue";
import { WEB_B_BLOCKS } from "./web-b/catalogue";
/** Every block this package lists for the web block catalogue. */
export const WEB_BLOCKS = WEB_B_BLOCKS;
// capc-text-glyph
export * as textGlyph from "./fx/text-glyph";

// capc-text-cycle: scramble and typewriter text
export * as textCycle from "./fx/text-cycle";

// capc-text-marks
export * as fxTextMarks from "./fx/text-marks";
export * as fxSiteUtils from "./fx/site-utils";
export {
  mountBeam, pathThrough, mirrorPathD, beamProgress,
  type Beam, type BeamOptions,
} from "./fx/path-scrub";
export * as navFx from "./fx/nav-fx";
// capc-micro-tactile
export * as microTactile from "./fx/micro-tactile";
export * as fxTextSwap from "./fx/text-swap";
// web-c text through a shader
export * as textGl from "./fx/text-gl";
// capc-webcam-grid
export * as fxWebcamGrid from "./fx/webcam-grid";
// capc glow surfaces
export * as glowSurfaces from "./fx/glow-surfaces";
export * as cursorImage from "./fx/cursor-image";
export * as liveCursors from "./fx/live-cursors";
// capc-electric
export * as fxElectric from "./fx/electric";
// capc-paper-fx: sticker peel, ticket tear, 3D card flip
export * as paperFx from "./fx/paper-fx";
// capc-globe: dotted globe and flat UAE map with arcs and pins
export * as fxGlobe from "./fx/globe";
export {
  RETRO_KINDS, bgRetroPoster, mountBgRetro, planBgRetro, retroGradientCss,
  type RetroKind, type RetroMount, type RetroPlan, type RetroWant,
} from "./fx/bg-retro";
export * as fxGalleryFx from "./fx/gallery-fx";
