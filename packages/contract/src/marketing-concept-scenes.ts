// The scene lines a website concept states (LEDGER 5af): per scene, what
// is shown, where its model or picture comes from, how the camera moves
// and what the visitor can do. Code checks them
// (tools/lib/sector-bar-concept).
import { z } from "zod";
import { text } from "./primitives";

export const MarketingConceptScene = z.strictObject({
  subject: text(1, 300),
  source: text(1, 300),
  camera: text(1, 300),
  visitor: text(1, 300),
});

// on filed records only, so they replay; no step asks for points now
const Filed = z.strictObject({ point: text(1, 60), how: text(1, 400) });

export const marketingConceptScenes = {
  // live 3D, film, or 3D made in advance: a flat page fails (5bb)
  depth: z.enum(["live-3d", "film", "pre-made-3d"]).optional(),
  scenes: z.array(MarketingConceptScene).optional(),
  barPoints: z.array(Filed).optional(),
};
