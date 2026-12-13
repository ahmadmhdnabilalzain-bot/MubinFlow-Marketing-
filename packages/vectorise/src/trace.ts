// Raster to SVG with visioncortex vtracer (through its Node bindings).
import {
  ColorMode, Hierarchical, PathSimplifyMode, readImageSync,
  vectorizeRawSync, type Config,
} from "@neplex/vectorizer";

export type Kind = "sketch" | "texture";

// "sketch": black ink on paper. "texture": a few flat colours.
export function configFor(kind: Kind, speckle: number): Config {
  return {
    colorMode: kind === "sketch" ? ColorMode.Binary : ColorMode.Color,
    hierarchical: Hierarchical.Stacked,
    filterSpeckle: speckle,
    colorPrecision: kind === "sketch" ? 6 : 5,
    layerDifference: 16,
    mode: PathSimplifyMode.Spline,
    cornerThreshold: 60,
    lengthThreshold: 4,
    maxIterations: 10,
    spliceThreshold: 45,
    pathPrecision: 2,
  };
}

export function trace(png: Buffer, kind: Kind, speckle = 4): string {
  const img = readImageSync(png);
  const cfg = configFor(kind, speckle);
  return vectorizeRawSync(
    img.pixels, { width: img.width, height: img.height }, cfg);
}
