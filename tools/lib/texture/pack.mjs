// The text that travels with every material: licence and README.
import { SEAM_LIMIT } from './seam.mjs';

export const LICENCE = `MubinFlow Texture Pack licence
==============================

These maps were made by MubinFlow with its own procedural code. No
photograph, scan, rival texture or third-party map was used.

MubinFlow dedicates them to the public domain under CC0 1.0 Universal
(https://creativecommons.org/publicdomain/zero/1.0/).

You may copy, change, sell and use them for any purpose, including
client work and products, with no credit and no fee.

They are provided as they are, with no warranty of any kind.
`;

const MAPS = [
  ['albedo', 'colour, sRGB, 8-bit'],
  ['normal', 'tangent-space normal, OpenGL (green up), linear, 8-bit'],
  ['roughness', 'linear grey, 8-bit'],
  ['metalness', 'linear grey, 8-bit (0 non-metal, 255 metal)'],
  ['ao', 'ambient occlusion, linear grey, 8-bit'],
  ['height', 'displacement, linear grey, 16-bit'],
];

export function readme(r, size, seam) {
  const k = size / 1024;
  const rows = MAPS.map(([m, d]) => `- ${r.id}_${m}_${k}k.png: ${d}`);
  return `# ${r.name} (${k}K)

${r.blurb}

Family: ${r.family}. One tile covers about ${r.tileM} m. The maps tile
without a seam in both directions. Size: ${size} by ${size} pixels.

## Maps

${rows.join('\n')}

## Use

- Set the albedo as sRGB colour. Set every other map as linear data.
- Normal strength: relief is about ${r.bump} of a tile width, so the
  look is the same at 1K and 2K.
- three.js: map, normalMap, roughnessMap, metalnessMap, aoMap; use
  the height as displacementMap with a small scale.
- Blender, Unity, Unreal and Godot read the same maps. In a DirectX
  engine, flip the green channel of the normal map.

## Checks made when it was built

- Edge seam score, albedo: ${seam.albedo.toFixed(2)} (limit ${SEAM_LIMIT};
  near 1 means the wrap looks like any other step).
- Edge seam score, height: ${seam.height.toFixed(2)}.

## Licence

CC0 1.0 Universal. See LICENCE.txt. Made by MubinFlow.
`;
}
