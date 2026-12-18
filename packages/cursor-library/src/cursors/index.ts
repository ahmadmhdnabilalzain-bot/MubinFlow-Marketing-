// The registry: every cursor, in the order of the catalogue.
import type { MarketingCursorDef } from "../types";
import { AERO_ARROW, BIT_ARROW, BIT_PENCIL, CUSTOM_POINTER, Y2K_ARROW,
  Y2K_HEART_ARROW } from "./arrows";
import { BIT_HEART, KITTY, PEEPERS, Y2K_BUNNY, Y2K_CHERRY, Y2K_STAR }
  from "./charms";
import { GHOST, SILKY, SWIRL } from "./ribbons";
import { DOT_TRAIL, PIXEL_TRAIL, STARDUST } from "./sparks";
import { CLICK_BURST, FLASHLIGHT, PARTICLE_WEB, SHOCKWAVE }
  from "./bursts";
import { CLOTH, ROPE, SPRING_CHAIN, SQUISH } from "./matter";
import { ASCII_FIELD, DOT_GRID_WARP, FLUID_SMOKE, INK_FLUID,
  MAGNET_LINES } from "./fields";
import { CROSSHAIR, DOT_RING, FIGMA, TEXT_FLAG } from "./guides";
import { LIQUID_GLASS, LIQUID_GLASS_TRAIL, MAGNETIC, VARIABLE_TYPE }
  from "./dom";
import { BUTTERFLY, EYES } from "./critters";

export const MARKETING_CURSORS: readonly MarketingCursorDef[] = [
  AERO_ARROW, CUSTOM_POINTER, Y2K_ARROW, Y2K_HEART_ARROW, BIT_ARROW,
  BIT_PENCIL, BIT_HEART, Y2K_STAR, Y2K_BUNNY, Y2K_CHERRY, KITTY, PEEPERS,
  GHOST, SILKY, SWIRL, STARDUST, PIXEL_TRAIL, DOT_TRAIL, TEXT_FLAG,
  CLICK_BURST, SHOCKWAVE, FLASHLIGHT, PARTICLE_WEB, ROPE, SPRING_CHAIN,
  SQUISH, CLOTH, FLUID_SMOKE, INK_FLUID, ASCII_FIELD, MAGNET_LINES,
  DOT_GRID_WARP, CROSSHAIR, DOT_RING, FIGMA, MAGNETIC, LIQUID_GLASS,
  LIQUID_GLASS_TRAIL, VARIABLE_TYPE, BUTTERFLY, EYES,
];

export function marketingCursorById(id: string): MarketingCursorDef {
  const d = MARKETING_CURSORS.find((c) => c.id === id);
  if (!d) throw new Error(`no such cursor: ${id}`);
  return d;
}
