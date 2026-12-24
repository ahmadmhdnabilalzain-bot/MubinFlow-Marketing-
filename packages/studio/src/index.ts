// Public surface of the studio. Names start MarketingStudio,
// marketingStudio or MARKETING_STUDIO_.
export { compositionSchema as marketingStudioCompositionSchema }
  from './schema';
export type { Composition as MarketingStudioComposition } from './schema';
export { validateComposition as marketingStudioValidate }
  from './validate';
export { COMPONENTS as MARKETING_STUDIO_COMPONENTS,
  COMPONENT_LIST as MARKETING_STUDIO_COMPONENT_LIST } from './registry';
export { renderFile as marketingStudioRender } from './render';
export { renderStill as marketingStudioStill } from './still';
export { measureComposition } from './measure';
export { measureFile as marketingStudioMeasure } from './measure-file';
export { buildCatalogue as marketingStudioCatalogue } from './catalogue';
export { MARKETING_STUDIO_FONT_PAIR } from './fonts';
export type { MarketingStudioRenderer } from './renderer';
export type { ComponentDef as MarketingStudioComponent } from './component';
export { JOINS as MARKETING_STUDIO_JOINS, MOVES as MARKETING_STUDIO_MOVES,
  FINISHES as MARKETING_STUDIO_FINISHES } from './registry';
export { FAMILIES as MARKETING_STUDIO_FAMILIES } from './families';
export type { Family as MarketingStudioFamily } from './family';
export { renderScene as marketingStudioRenderScene } from './scenes';
export { composeSoundEvents as marketingStudioComposeSoundEvents }
  from './sound/compose';
export { registerKitSynth as marketingStudioRegisterKitSynth }
  from './sound/synth';
export {
  MEANINGS as MARKETING_STUDIO_SOUND_MEANINGS,
  PACK_NAMES as MARKETING_STUDIO_SOUND_PACKS,
  labelsOf as marketingStudioSoundLabels,
  renderMeaning as marketingStudioRenderMeaning,
} from './sound/pack-sound';
export { pathMorph as marketingStudioPathMorph } from './families/path-morph';
export { family as MARKETING_STUDIO_TEXT_WARP } from './families/text-warp';
export * as marketingStudioAlpha from './alpha-encode';
export { makeTitle as marketingStudioTitle,
  LETTER_STYLES as MARKETING_STUDIO_LETTER_STYLES } from './titles';
export type { TitleOrder as MarketingStudioTitleOrder } from './titles';
export { family as MARKETING_STUDIO_STYLISE } from './families/stylise';
export {
  geoGlobe as marketingStudioGeoGlobe,
  geoRoute as marketingStudioGeoRoute,
} from './families/geo';
export { family as MARKETING_STUDIO_JOINS_FX } from './families/joins-fx';
export * as marketingStudioBatch from './batch';
export { puppet as marketingStudioPuppet } from './families/puppet';
export { physics2d as marketingStudioPhysics2d } from './families/physics2d';
export { probeLottie as marketingStudioLottieProbe,
  renderLottie as marketingStudioLottieRender } from './lottie';
export { flowDiagram as marketingStudioFlowDiagram } from './families/diagram';
export {
  probeRive as marketingStudioProbeRive,
  renderRive as marketingStudioRenderRive,
} from './rive';
export { drawnRefusal as marketingStudioDrawnRefusal,
  drawnRefusals as marketingStudioDrawnRefusals } from './drawn';
