// One check for everything our agents write that will be seen: pages,
// workspaces, scenes and shaders. Every route that turns code into a
// file a client can see calls it at that last door (5ad, 4sf, 4tn).
// What is listed passes; the rest is refused. A file with a record
// (the order's own, or a listed starter's) is not agent code.
import { SHAPE_FILES } from './code-kinds.mjs';
import { scriptFaults } from './code-look-js.mjs';
import { shaderFaults } from './shader-look.mjs';

export const CODE_WHY = 'no object is drawn in code: use a picture, film '
  + 'or model file with a record';

const squash = (s) => String(s).replace(/\s+/g, ' ').replace(/> </g, '><')
  .trim();
const DATA_SVG = /data:\s*image\/svg|image\/svg\+xml[^"'>]*[,;]|PHN2Zy/i;

/** Inline SVG passes only when it is part of an icon or logo file. */
function svgFaults(html, allowed) {
  const ok = allowed.map(squash);
  const found = html.match(/<svg\b[^>]*\/>|<svg\b[\s\S]*?(<\/svg>|$)/gi);
  return (found ?? []).filter((s) => !ok.some((a) => a.includes(squash(s))))
    .map(() => 'it draws inline SVG that is not one of our icons or the '
      + 'logo file');
}

const SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;

function inlineFaults(html) {
  const out = [];
  for (const [, attrs, body] of html.matchAll(SCRIPT)) {
    const type = /\btype\s*=\s*["']?([^"'\s>]+)/i.exec(attrs)?.[1] ?? '';
    if (/importmap/i.test(type)) out.push('it remaps its libraries');
    else if (/shader/i.test(type)) {
      out.push(...shaderFaults(body).map((w) => `its shader draws ${w}`));
    } else if (body.trim() && !/json/i.test(type)) {
      out.push(...scriptFaults(body, 'inline.js'));
    }
  }
  return out;
}

function htmlFaults(html, { icons = [] }) {
  const bare = html.replace(SCRIPT, '<script></script>');
  const out = [...svgFaults(bare, icons), ...inlineFaults(html)];
  if (MESH_CSS.test(bare)) out.push(MESH_WHY);
  if (DATA_SVG.test(html)) out.push('it holds a picture in a data:svg '
    + 'address');
  if (/type\s*=\s*["']image\/svg/i.test(bare)) out.push('it embeds an SVG '
    + 'object');
  if (/<script\b[^>]*\bsrc\s*=\s*["']?(https?:|\/\/|data:|blob:)/i
    .test(html)) out.push('it loads a script from outside the build');
  if (/\son\w+\s*=\s*["'][^"']*getContext/i.test(bare)) {
    out.push('it draws on a 2D canvas');
  }
  return out;
}

/** Two or more round or swept gradients laid in one background: a mesh
 * of blobs drawn in a style sheet. */
export const MESH_CSS =
  /(radial|conic)-gradient\([^;{}]*\b(radial|conic)-gradient\(/i;
const MESH_WHY = 'its style sheet draws a mesh of colour blobs';

const JS = /\.(m?js|cjs|jsx|ts|tsx|mts|cts)$/i;

function fileFaults(f, opts) {
  const { path, text } = f;
  if (SHAPE_FILES.test(path)) {
    return ['a shape file written by hand has no record'];
  }
  if (/\.html?$/i.test(path)) return htmlFaults(text, opts);
  if (JS.test(path)) {
    return scriptFaults(text, path,
      { config: /(^|\/)vite\.config\./.test(path) });
  }
  if (/\.(glsl|frag|vert|wgsl)$/i.test(path)) {
    return shaderFaults(text).map((w) => `its shader draws ${w}`);
  }
  if (/\.css$/i.test(path) && MESH_CSS.test(text)) return [MESH_WHY];
  if (DATA_SVG.test(text) || /<svg[\s>]/i.test(text)) {
    return ['it holds SVG or a data:svg address'];
  }
  return [];
}

/** What only our own listed pieces may do: a starter's page code as we
 * ship it. No way of building a solid is among these. */
const PIECES_MAY = /^it draws on a 2D canvas$/;

const faultsOf = (f, opts) => [...new Set(fileFaults(f, opts))]
  .filter((why) => !(opts.listed?.(f) && PIECES_MAY.test(why)));

/** Plain reasons, each with its file, for the files of one build.
 * files: [{ path, text }]. opts.recorded(file) true for a file with a
 * record; opts.listed(file) true for an unchanged file of a listed
 * piece; opts.icons: the icon and logo SVG texts that may be inline. */
export function codeFaults(files, opts = {}) {
  return files.filter((f) => !opts.recorded?.(f)).flatMap((f) =>
    faultsOf(f, opts)
      .map((why) => `${f.path}: refused, ${why}; ${CODE_WHY}`));
}
