// Per-prop documents and the catalogue row of the prop library.
import fs from 'node:fs';
import path from 'node:path';
import { catalogueRow, sha256 } from '../pipeline.mjs';

const LICENCE = (name) => `${name}

Original work made for MubinFlow by our own code. No rival model,
picture, texture or text was copied or traced; only the real-world size
of the object it stands for was used.

Released under CC0 1.0 style terms: the maker waives all rights to the
extent the law allows, and you may copy, change, use and sell it with
no credit and no permission. It comes with no warranty of any kind.
`;

const README = (spec, row, family) => `# ${spec.name}

- id: \`${spec.id}\`; made by the \`${family}\` builder
- real-world size: ${row.size.map((v) => `${v} m`).join(' x ')} (w, h, d)
- ${row.triangles} triangles, ${row.materials} PBR materials
- files: \`${spec.id}.glb\` (glTF 2.0), \`${spec.id}.fbx\` (binary, textures
  embedded), \`${spec.id}.blend\` (Blender), views and cover
- licence: CC0 1.0 style, ours (see \`LICENCE.txt\`)

The big files are held outside git; their sha256 are in \`sha256.json\`.
`;

export function writeProp(dir, spec, family, row) {
  const d = path.join(dir, 'items', spec.id);
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'LICENCE.txt'), LICENCE(spec.name));
  fs.writeFileSync(path.join(d, 'README.md'), README(spec, row, family));
}

const hashOf = (f) => (fs.existsSync(f) ? sha256(fs.readFileSync(f)) : null);

/** The catalogue row of one built prop, with the hash of each file. */
export function propRow(item, built, spec, family, heldDir) {
  const at = (ext) => path.join(heldDir, item.id, `${item.id}.${ext}`);
  return catalogueRow(item, built, {
    family: 'prop',
    builder: family,
    mat: spec.mat,
    asked: [spec.w, spec.d, spec.h],
    fbx: hashOf(at('fbx')),
    blend: hashOf(at('blend')),
    cover: `covers/prop-${item.id}.webp`,
  });
}
