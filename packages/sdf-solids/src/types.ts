// The vocabulary of the solids: seven shapes, five materials, and the
// control shapes the settings schema is made of.
export const SHAPE_IDS = ["sphere", "torus", "gem", "blob", "star",
  "link", "ribbon"] as const;
export const MATERIAL_IDS = ["clay", "lacquer", "metal", "glass",
  "matcap"] as const;

export type ShapeId = (typeof SHAPE_IDS)[number];
export type MaterialId = (typeof MATERIAL_IDS)[number];

export type SolidValue = string | number | boolean;
export type SolidSettings = Record<string, SolidValue>;

export type SolidControl =
  | { kind: "choice"; key: string; options: readonly string[];
      default: string }
  | { kind: "colour"; key: string; default: string }
  | { kind: "range"; key: string; min: number; max: number;
      step: number; default: number }
  | { kind: "toggle"; key: string; default: boolean };

/** A picture a solid can refract or reflect: any canvas, image or
 * video the browser can upload as a texture. */
export type SolidImage = TexImageSource;
