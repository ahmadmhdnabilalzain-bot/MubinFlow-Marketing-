// Code-made social posts, carousels and stories (LEDGER 4nt, 4nm).
export { renderSlide as marketingRenderSlide, launch as marketingLaunch,
  chromiumReady as marketingChromiumReady } from "./render";
export { pageOf as marketingPageOf } from "./page";
export { tagPicture as marketingTagPicture,
  tagOfPicture as marketingTagOfPicture } from "./tag";
export { familyOf as marketingFamilyOf,
  familiesOf as marketingFamiliesOf, FAMILIES as MARKETING_FAMILIES }
  from "./families";
export { pickFamily as marketingPickFamily } from "./pick";
export { HELD as MARKETING_HELD_FAMILIES } from "./families/held";
export { slidesOf as marketingSlidesOf, renderSet as marketingRenderSet,
  STORY_FRAMES as MARKETING_STORY_FRAMES } from "./set";
export type { SetPlan as MarketingSetPlan, SetKind as MarketingSetKind }
  from "./set";
export { tokensOf as marketingTokensOf } from "./colour";
export { MARKETING_SECTORS, MARKETING_ROLES, MARKETING_SHAPES,
  MARKETING_LIMITS } from "./types";
export type { MarketingSector, MarketingRole, MarketingShape, Lang
  as MarketingLang, SocialBrand as MarketingSocialBrand, SlideCopy as
  MarketingSlideCopy, SlideInput as MarketingSlideInput, FamilyDef as
  MarketingFamilyDef, Rendered as MarketingRendered } from "./types";
export { reflowSlide as marketingReflowSlide, reflowSet as
  marketingReflowSet, reflowPage as marketingReflowPage, REFLOW_SHAPES as
  MARKETING_REFLOW_SHAPES, REFLOW_PLACEMENTS as MARKETING_REFLOW_PLACEMENTS }
  from "./reflow";
export type { ReflowShape as MarketingReflowShape, ReflowInput as
  MarketingReflowInput, ReflowRendered as MarketingReflowRendered, Focus as
  MarketingFocus } from "./reflow";
export { overlaySlide as marketingOverlaySlide, overlaySet as
  marketingOverlaySet, overlaySvg as marketingOverlaySvg, OVERLAY_LAYERS as
  MARKETING_OVERLAY_LAYERS, OVERLAY_ANCHORS as MARKETING_OVERLAY_ANCHORS }
  from "./overlay-set";
export { renderTrend as marketingRenderTrend,
  trendPageOf as marketingTrendPageOf, checkTrend as marketingCheckTrend,
  realNameIn as marketingRealNameIn, FEED_CROP as MARKETING_FEED_CROP,
  TREND_LIMITS as MARKETING_TREND_LIMITS }
  from "./trend";
export type { TrendInput as MarketingTrendInput } from "./trend";
export { runsOf as marketingRunsOf, runsHtml as marketingRunsHtml,
  visibleOf as marketingVisibleOf } from "./runs";
export { checkDoc as marketingCheckDoc } from "./doc/check";
export { renderFrame as marketingRenderFrame } from "./doc/render";
export { paletteOf as marketingPaletteOf } from "./doc/palette";
export { SIZES as MARKETING_DOC_SIZES } from "./doc/types";
export type { DesignDoc as MarketingDesignDoc, DocBrand as
  MarketingDocBrand, FrameDoc as MarketingFrameDoc, Screen as
  MarketingScreen } from "./doc/types";
