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
export { buildCatalogue as marketingStudioCatalogue } from './catalogue';
export { MARKETING_STUDIO_FONT_PAIR } from './fonts';
export type { MarketingStudioRenderer } from './renderer';
export type { ComponentDef as MarketingStudioComponent } from './component';
export { renderScene as marketingStudioRenderScene } from './scenes';
