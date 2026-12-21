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
  // the media group (R2B-media): the order's own models and films
  'alpha-loop': ['media/film.ts', 'alpha'],
  'hls-film': ['media/film.ts', 'hls'],
  'explode-product': ['media/scene.ts', 'explode'],
  'clip-scrub': ['media/scene.ts', 'clip'],
  'shatter-shards': ['media/scene.ts', 'shatter'],
  'screen-device': ['media/scene.ts', 'screen'],
  'ktx2-model': ['media/scene.ts', 'ktx2'],
  'portal-scene': ['media/scene.ts', 'portal'],
  'post-grade': ['media/hero.ts', 'postGrade'],
  'atmos-hero': ['media/hero.ts', 'atmosHero'],
  'strands-hair': ['media/strands.ts', 'strands'],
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

// Blocks of the web-b group that no page can place, and why. The
// assembler says the reason in words; the maker is not offered them.
export const UNPLACEABLE = {
  'ar-viewer': 'it opens the device\'s own AR session, which asks the '
    + 'visitor for the camera, and its viewer is a separate vendor script '
    + 'that the page\'s one-script policy does not allow',
  'loader-intro': 'an intro that covers the page while files load is the '
    + 'preloader curtain the owner\'s ban 4sh-117 forbids',
  'msdf-text': 'it needs a signed-distance font atlas and a text shaper '
    + 'file, and an order holds neither',
  'keys-scroll': 'its stops are written against the page\'s own elements '
    + 'in code, and a JSON prop cannot carry them',
  'audio-bed': 'it needs a manifest of sound files and a visible toggle '
    + 'the order does not define; sound stays off the page',
};
