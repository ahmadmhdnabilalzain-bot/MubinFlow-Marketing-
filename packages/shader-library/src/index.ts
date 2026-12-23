export type * from "./types";
export { MARKETING_SHADERS, marketingShaderById } from "./shaders";
export { marketingShaderSchema, marketingShaderDefaults,
  marketingShaderNormalise } from "./schema";
export { LOOP_SECONDS, marketingFragment } from "./glsl";
export { marketingRenderer, marketingLoopAngle,
  type MarketingRenderer } from "./render";
export { marketingMountShader, type MarketingMounted,
  type MarketingMountOptions, type MarketingShaderMode }
  from "./runtime";
export { MarketingShader, type MarketingShaderProps } from "./react";
export { marketingShaderCatalogue, type MarketingShaderRow }
  from "./catalogue";
export { createSceneVariables, type SceneVariableDef,
  type SceneVariableValue, type SceneVariants, type SceneVariableChange,
  type SceneManifest, type SceneVariables } from "./variables";
export { bindSceneToShader, bindClock, bindAudio, audioLevel,
  type SettingsTarget, type Schedule, type LevelReader }
  from "./variables-bind";
export { MARKETING_SHADER_LOOKS, marketingShaderLooks,
  marketingShaderLookSettings, type MarketingShaderLook }
  from "./named-looks";
export { WEB_BLOCKS } from "./web-blocks";
export { LOOK_CATALOGUE, lookFamilies, pickLooks, type LookCatalogueEntry }
  from "./look-catalogue";
export { createPointerFeed, POINTER_MODES, HOLD_TOUCH_MS }
  from "./pointer";
export type { PointerFeed, PointerMode, PointerSample } from "./pointer";
export { marketingPointerPoint } from "./render";
export { BACKDROP_CATALOGUE, backdropFamilies, pickBackdrops,
  type BackdropEntry } from "./looks/shader-b/catalogue";
