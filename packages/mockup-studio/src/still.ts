// A mockup as one still picture for a page: the recipe, the pose it
// offers and the frame, turned into the settings the studio paints
// and the pixel size of the picture. Refusals say what to change.
import { marketingNormalise, marketingFrameAspect,
  type MarketingSettings } from "./controls";
import { marketingModel, MARKETING_MODELS } from "./models/index";
import { marketingPose } from "./poses";
import type { MarketingFrame, MarketingModel } from "./types";

export const MARKETING_STILL_FRAMES: readonly MarketingFrame[] = ["4:5",
  "1:1", "9:16", "16:9"];

export type MarketingStill = {
  model: MarketingModel; settings: MarketingSettings;
  width: number; height: number;
};

/** What to paint for `recipe` in `pose`, `longEdge` pixels on the
 * long side. A recipe outside the list, a pose the recipe does not
 * offer and a frame outside the four are refused. */
export function marketingStill(recipe: string, pose: string, frame:
  string, longEdge: number): MarketingStill {
  const model = MARKETING_MODELS.find((m) => m.id === recipe);
  if (!model) {
    throw new Error(`mockup-studio: "${recipe}" is not one of the `
      + `${MARKETING_MODELS.length} recipes`);
  }
  if (!model.poses.includes(pose)) {
    throw new Error(`mockup-studio: ${recipe} has no pose "${pose}"; `
      + `it offers ${model.poses.join(", ")}`);
  }
  if (!MARKETING_STILL_FRAMES.includes(frame as MarketingFrame)) {
    throw new Error(`mockup-studio: frame "${frame}" is not one of `
      + MARKETING_STILL_FRAMES.join(", "));
  }
  const p = marketingPose(pose);
  const settings = marketingNormalise({ ...p, frame, mood: model.mood,
    transparent: false });
  const a = marketingFrameAspect(frame as MarketingFrame);
  const long = Math.max(64, Math.min(4096, Math.round(longEdge)));
  const width = a >= 1 ? long : Math.round(long * a);
  const height = a >= 1 ? Math.round(long / a) : long;
  return { model: marketingModel(recipe), settings, width, height };
}
