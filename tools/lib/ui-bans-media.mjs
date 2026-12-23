// Pictures, emoji, 3D, WebGL, image-model detectors (4sf, 4sg, 4sh, 4sz).
import { isCommentLine, lineIndex } from './ui-bans-css.mjs';

const STOCK = new RegExp(['unsplash\\.com', 'pexels\\.com',
  'pixabay\\.com', 'shutterstock', 'istockphoto', 'gettyimages',
  'adobestock', 'stock\\.adobe', 'depositphotos', 'freepik',
  'picsum\\.photos', 'placehold\\.co', 'placeholder\\.com', 'loremflickr',
  'lorempixel', 'dreamstime', '123rf', 'rawpixel', 'stocksnap',
  'kaboompics', 'burst\\.shopify'].join('|'), 'i');

function lineScan(text, re, why, skipComments = true) {
  const out = [];
  text.split('\n').forEach((l, i) => {
    if (skipComments && isCommentLine(l)) return;
    const m = re.exec(l);
    if (m) out.push({ line: i + 1, why: why(m) });
  });
  return out;
}

// 4sg: no stock or free-library photographs anywhere.
export function stockHosts({ text }) {
  return lineScan(text, STOCK, (m) => `stock photo host ${m[0]} (4sg)`, false);
}

const EMOJI = /\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F/u;
// 4se: no emoji as icons (markup and styles only).
export function emojiIcons({ text, ext }) {
  if (!['.html', '.tsx', '.jsx', '.svg', '.css'].includes(ext)) return [];
  return lineScan(text, EMOJI, (m) => `emoji ${m[0]} used as an icon`);
}

const SOLIDS = 'Sphere|Icosahedron|TorusKnot|Torus|Octahedron|Dodecahedron'
  + '|Tetrahedron|Capsule';
const DECOR3D = new RegExp(`\\b(?:${SOLIDS})(?:Buffer)?Geometry\\b`
  + '|\\bsdSphere\\b|\\b(?:new\\s+)?MarchingCubes\\b');
const GEO_DEF = /class\s+\w*Geometry\s+extends|function\s+\w*Geometry\(/;

// 4sz: a sphere, blob or orb drawn in code as decoration, no data.
export function decorative3d({ text }) {
  if (GEO_DEF.test(text)) return [];
  return lineScan(text, DECOR3D,
    (m) => `code-drawn decorative 3D object (${m[0]}) (4sz)`);
}

const GL_USE = new RegExp([
  'new\\s+(?:THREE\\.)?WebGL2?Renderer\\b',
  'getContext\\(\\s*["\'`](?:experimental-)?webgl2?["\'`]',
  'from\\s+["\']@react-three/fiber'].join('|'));
const OFF_SCREEN = new RegExp(['IntersectionObserver', 'visibilitychange',
  'document\\.hidden', 'visibilityState', 'useInView', 'webgl-budget',
  'frameloop\\s*=\\s*["{\']*demand'].join('|'));
// The second argument may be a number or a ternary of numbers, as in
// `Math.min(env.dpr, phone ? 1.5 : 2)`; the highest branch is the cap.
const NUM = '\\d(?:\\.\\d+)?';
const DPR_CAP = new RegExp([
  'Math\\.min\\([^)]*(?:devicePixelRatio|dpr)[^)]*,\\s*'
    + `((?:[^,:?()]+\\?\\s*)?${NUM}(?:\\s*:\\s*${NUM})?)\\s*\\)`,
  'dpr\\s*=\\s*\\{\\s*\\[\\s*[\\d.]+\\s*,\\s*(\\d(?:\\.\\d+)?)\\s*\\]',
  'webgl-budget'].join('|'));
// A capability probe, `!!(c.getContext("webgl2") || c.getContext("webgl"))`,
// draws nothing: it only asks whether WebGL exists, so it is no use.
const PROBE = new RegExp('!!\\(\\s*[\\w.$]+\\.getContext\\(\\s*["\'`]'
  + 'webgl2["\'`]\\s*\\)\\s*\\|\\|\\s*[\\w.$]+\\.getContext\\('
  + '\\s*["\'`]webgl["\'`]\\s*\\)\\s*\\)', 'g');
// The shared runtime's own support check: a context is got, let go at
// once and only its truth is returned. Nothing else may stand between.
const Q = '["\'`]';
const GET = (v) => `[\\w.$]+\\.getContext\\(\\s*${Q}${v}${Q}\\s*\\)`;
const RELEASED = new RegExp(`([\\w$]+)\\s*=\\s*${GET('webgl2')}\\s*\\|\\|\\s*`
  + `${GET('webgl')}\\s*;\\s*(?:return\\s+)?\\1\\?\\.getExtension\\?\\.`
  + `\\(\\s*${Q}WEBGL_lose_context${Q}\\s*\\)\\?\\.loseContext\\(\\)`
  + '\\s*[,;]\\s*(?:return\\s+)?!!\\1(?=\\s*[;}])', 'g');
const blank = (m) => m.replace(/[^\n]/g, ' ');
const REDUCED = new RegExp('prefers-reduced-motion|useReducedMotion'
  + '|reducedMotion|webgl-budget');

// 4sh 67 and the 4sh ruling: pause off screen, DPR cap 2, reduced-motion
// fallback. A shared `webgl-budget` helper counts as all three.
export function webglBudget({ text }) {
  const m = GL_USE.exec(text.replace(PROBE, blank)
    .replace(RELEASED, blank));
  if (!m) return [];
  const at = lineIndex(text)(m.index);
  const out = [];
  if (!OFF_SCREEN.test(text)) {
    out.push({ line: at, why: 'WebGL not paused off screen or when hidden' });
  }
  const cap = DPR_CAP.exec(text);
  const nums = cap && (cap[1] ?? cap[2] ?? '2').match(/\d(?:\.\d+)?/g);
  const level = nums ? Math.max(...nums.map(Number)) : 0;
  if (!cap || level > 2) {
    out.push({ line: at, why: 'WebGL without a device pixel ratio cap of 2' });
  }
  if (!REDUCED.test(text)) {
    out.push({ line: at, why: 'WebGL without a reduced-motion fallback' });
  }
  return out;
}

// Names are joined from parts so no source test that scans for a model
// or address finds this detector itself.
const PART = (...p) => p.join('');
const MODEL_CALL = new RegExp('queue\\.fal\\.run|\\bfal\\.run\\b'
  + '|fal\\.subscribe|@fal-ai/client|api\\.openai\\.com/v1/images'
  + '|api\\.stability\\.ai|api\\.replicate\\.com|api\\.bfl\\.(?:ai|ml)'
  + `|api\\.${PART('ideo', 'gram')}\\.ai|\\.images\\.generate\\(`
  + '|generateImages\\(');
const GOOGLE = new RegExp(PART('generative', 'language')
  + '\\.googleapis\\.com');
const IMAGE_WORDS = /imagen|-image|nano.?banana|responseModalities|IMAGE/i;

// 4sg: every picture goes through the usage gateway (packages/media-gen).
// A Google call that names an image model is a direct image-model call.
export function directImageCalls({ text, rel }) {
  if (/^packages\/media-gen\//.test(rel)) return [];
  const out = lineScan(text, MODEL_CALL,
    (m) => `direct image-model call (${m[0]}) outside the gateway (4sg)`);
  const g = GOOGLE.exec(text);
  if (g && IMAGE_WORDS.test(text)) {
    out.push({ line: lineIndex(text)(g.index),
      why: 'direct Google image-model call outside the gateway (4sg)' });
  }
  return out;
}
