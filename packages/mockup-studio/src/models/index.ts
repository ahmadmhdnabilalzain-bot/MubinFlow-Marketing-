// Every mockup we make: one list, one lookup. Each id is the name of
// the reference page without its "-mockup" ending.
import type { MarketingModel } from "../types";
import { bagModels } from "./bag";
import { boxModels } from "./box";
import { cardModels } from "./card";
import { garmentModels } from "./garment";
import { laptopModels } from "./laptop";
import { phoneModels } from "./phone";
import { propModels } from "./prop";
import { screenModels } from "./screens";
import { signModels } from "./sign";

export const MARKETING_MODELS: readonly MarketingModel[] = [
  ...phoneModels(), ...laptopModels(), ...screenModels(), ...cardModels(),
  ...boxModels(), ...bagModels(), ...garmentModels(), ...signModels(),
  ...propModels(),
];

export function marketingModel(id: string): MarketingModel {
  const m = MARKETING_MODELS.find((x) => x.id === id);
  if (!m) throw new Error(`mockup-studio: no mockup called ${id}`);
  return m;
}
