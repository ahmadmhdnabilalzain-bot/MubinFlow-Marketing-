// The scene lines and the sector points a website concept states
// (LEDGER 5af): per scene, what is shown, where its model or picture
// comes from, how the camera moves and what the visitor can do; and,
// point by point, how the concept reaches the sector bar. Code checks
// them against the order's sector guide (tools/lib/sector-bar-concept).
import { z } from "zod";
import { text } from "./primitives";

export const MarketingConceptScene = z.strictObject({
  subject: text(1, 300),
  source: text(1, 300),
  camera: text(1, 300),
  visitor: text(1, 300),
});

export const MarketingConceptBarPoint = z.strictObject({
  point: text(1, 60),
  how: text(1, 400),
});

export const marketingConceptScenes = {
  scenes: z.array(MarketingConceptScene).max(12).optional(),
  barPoints: z.array(MarketingConceptBarPoint).max(80).optional(),
};
