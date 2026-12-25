// The last door for a page an agent wrote: every text file of the scene
// folder goes through the one code check before a browser opens it. SVG
// files have no record here, so a scene takes its marks as pictures.
import fs from 'node:fs';
import path from 'node:path';
import { codeFaults } from '../../../../tools/lib/code-look.mjs';
import type { SceneRefusal } from './types';

const TEXT = new RegExp('\\.(html?|[cm]?js|jsx|tsx?|css|svg|json|glsl|'
  + 'frag|vert|gltf|obj)$', 'i');

function textFiles(dir: string, rel = ''): { path: string;
  text: string }[] {
  return fs.readdirSync(path.join(dir, rel), { withFileTypes: true })
    .flatMap((e) => {
      const at = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) return textFiles(dir, at);
      if (!e.isFile() || !TEXT.test(e.name)) return [];
      return [{ path: at, text: fs.readFileSync(path.join(dir, at),
        'utf8') }];
    });
}

export function lookAtScene(folder: string): SceneRefusal[] {
  if (!fs.existsSync(folder)) return [];
  return codeFaults(textFiles(folder)).map((message) =>
    ({ code: 'drawn-object', message }));
}
