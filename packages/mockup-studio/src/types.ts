// The shapes the studio talks in. A model is data: parts with a shape,
// a place and a material, so every recipe can be checked without a
// browser. The page turns the same data into Three.js meshes.

export type MarketingMaterial = {
  colour: string;
  rough: number;
  metal: number;
  clearcoat?: number;
  emissive?: string;
  opacity?: number;
  /** Frosted or clear glass: drawn with transmission. */
  glass?: boolean;
};

export type MarketingShape =
  /** A rounded box: width, height, depth (z) and corner radius. */
  | { kind: "rbox"; w: number; h: number; d: number; r: number }
  /** A cylinder or cone along y; `top` is the top radius. */
  | { kind: "cyl"; r: number; h: number; top?: number }
  /** A ring or an arc of one (handles, straps): `arc` in degrees. */
  | { kind: "torus"; r: number; tube: number; arc: number }
  | { kind: "sphere"; r: number; sx?: number; sy?: number; sz?: number }
  /** A flat rounded sheet facing +z: the face that holds a design. */
  | { kind: "plane"; w: number; h: number; r?: number }
  /** A sheet bent into a pillow: bags, pouches, totes, shirts. */
  | { kind: "sheet"; w: number; h: number; bulge: number; pinch?: number;
    taper?: number; waist?: number };

export type MarketingArt = {
  /** The part of the design this face shows, 0 to 1 each way. */
  rect?: [number, number, number, number];
  /** What a part shows when no design is given. */
  empty: string;
};

export type MarketingPart = {
  id: string;
  shape: MarketingShape;
  at: [number, number, number];
  /** Degrees, x then y then z. */
  rot?: [number, number, number];
  material: MarketingMaterial;
  /** This part shows the user's design. */
  art?: MarketingArt;
  /** The art is a lit screen rather than printed matter. */
  screen?: boolean;
  /** Does not take part in the framing (the stage, the floor). */
  stage?: boolean;
  /** The group it sits in; its place and turn are the group's. */
  group?: string;
};

export type MarketingGroup = {
  at: [number, number, number];
  rot: [number, number, number];
};

export type MarketingPose = {
  tilt: number; turn: number; lean: number;
  x: number; y: number; zoom: number; perspective: number;
};

export type MarketingMood = "studio" | "daylight" | "night" | "stage";

export type MarketingModel = {
  id: string;
  family: MarketingFamily;
  name: string;
  about: string;
  parts: MarketingPart[];
  groups: Record<string, MarketingGroup>;
  /** Pose names this model offers, the first is the default. */
  poses: string[];
  mood: MarketingMood;
  /** The design is shaped like this (width over height). */
  aspect: number;
  /** A pose the model may rest on: its parts sit on y = 0. */
  floor: boolean;
};

export const MARKETING_FAMILIES = ["phone", "laptop", "tablet", "monitor",
  "watch", "card", "box", "bag", "garment", "sign", "prop"] as const;
export type MarketingFamily = typeof MARKETING_FAMILIES[number];

export type MarketingFrame = "fill" | "9:16" | "4:5" | "1:1" | "16:9";
export type MarketingFormat = "png" | "jpg" | "mp4" | "html";
