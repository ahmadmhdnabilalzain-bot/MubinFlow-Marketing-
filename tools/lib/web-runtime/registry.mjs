// The blocks a page can run, by catalogue id: the adapter file and
// export. A block of the catalogue that is not here is refused in
// words by the assembler (it has no page runtime yet).
const SHADER = ['sky', 'aurora', 'water', 'fabric', 'vortex', 'light',
  'pattern', 'solid'];
export const ADAPTERS = {
  ...Object.fromEntries(SHADER.map((f) => [`shader-${f}`,
    ['shader.ts', 'shaderLib']])),
  'shader-extra': ['shader.ts', 'shaderExtra'],
  'fluid-ink': ['fluid.ts', 'fluidInk'],
  'particle-form': ['particle.ts', 'particleForm'],
  ...Object.fromEntries(['switch', 'checkbox', 'range', 'stepper',
    'input', 'selector', 'tooltip', 'pagination', 'breadcrumb',
    'accordion', 'modal'].map((c) => [`ui-micro-${c}`,
    ['markup/micro.ts', `micro${c[0].toUpperCase()}${c.slice(1)}`]])),
  'ui-motion-piece': ['markup/motion.ts', 'uiMotion'],
  'text-preset': ['markup/motion.ts', 'textPreset'],
  'layer-stack': ['markup/stack.ts', 'layerStack'],
  'baked-video': ['markup/video.ts', 'bakedVideo'],
  // the stage group (W-REACH-ADAPTERS): scenes and effects on the
  // order's own picture, and the page's parameters
  'cloth-layer': ['stage/cloth.ts', 'clothLayer'],
  'depth-relight': ['stage/relight.ts', 'depthRelight'],
  'sdf-solid': ['stage/solid.ts', 'sdfSolid'],
  'blur-lens-effects': ['stage/fx.ts', 'blurLens'],
  'distort-effects': ['stage/fx.ts', 'distortFx'],
  'distort-feedback': ['stage/feedback.ts', 'distortFeedback'],
  'env-scene': ['stage/env.ts', 'envScene'],
  'scene-events': ['stage/drive.ts', 'sceneEvents'],
  'scene-variables': ['stage/drive.ts', 'sceneVariables'],
};
/** Blocks whose picture is the mount's own <img>: that file must be
 * one of the order's files (checked by the assembler). */
export const PICTURE_HOST = ['cloth-layer', 'depth-relight', 'sdf-solid',
  'blur-lens-effects', 'distort-effects', 'distort-feedback'];
/** What the model must know to use a block; added to its list line. */
export const HINTS = {
  'scene-events': 'writes the CSS variable --mf-<param> on the mount (a '
    + 'number from "from" to "to"); style the mount\'s own children with '
    + 'it, e.g. style="opacity:var(--mf-amount,1)"',
  'scene-variables': 'writes --mf-v-<name> on the mount; an <input '
    + 'type=range data-mf-set=<name>> inside the mount drives it; style '
    + 'with var(--mf-v-<name>,<value>)',
  'env-scene': 'draws a world behind the mount\'s text; keep the text '
    + 'light and short, on the mount',
};
