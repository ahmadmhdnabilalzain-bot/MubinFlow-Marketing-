// Material for each part of the bag. The page paints the textures.
import type { Mat } from "./glb";

export const MATS: Mat[] = [
  { name: "kraft", colour: [0.78, 0.62, 0.42], metallic: 0,
    roughness: 0.62 },
  { name: "label", colour: [1, 1, 1], metallic: 0, roughness: 0.55 },
  { name: "valve", colour: [0.1, 0.07, 0.05], metallic: 0.2,
    roughness: 0.4 },
  { name: "origin", colour: [1, 1, 1], metallic: 0, roughness: 0.55 },
];
