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
  // the fx group (W-CAPC-WIRE): one block a folder of site-runtime/fx;
  // electric, path-scrub, text-glyph (ui-bans) and lanyard (size) are
  // held out; see FX_HELD_OUT
  'bg-liquid': ['fx/backgrounds.ts', 'bgLiquid'],
  'bg-retro': ['fx/backgrounds.ts', 'bgRetro'],
  'cursor-image': ['fx/cursor.ts', 'cursorImage'],
  'gallery-fx': ['fx/gallery.ts', 'galleryFx'],
  'globe': ['fx/globe.ts', 'globe'],
  'glow-surfaces': ['fx/glow.ts', 'glowSurfaces'],
  'micro-tactile': ['fx/micro.ts', 'microTactile'],
  'nav-fx': ['fx/nav.ts', 'navFx'],
  'paper-fx': ['fx/paper.ts', 'paperFx'],
  'site-utils': ['fx/utils.ts', 'siteUtils'],
  'text-cycle': ['fx/text.ts', 'textCycle'],
  'text-gl': ['fx/text.ts', 'textGl'],
  'text-marks': ['fx/text.ts', 'textMarks'],
  'text-swap': ['fx/text.ts', 'textSwap'],
  'webcam-grid': ['fx/webcam.ts', 'webcamGrid'],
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
  // the web-b interact and scroll group (W-WEB-ADAPT)
  'loader-intro': ['web-b/loader.ts', 'loaderIntro'],
  'keys-scroll': ['web-b/keys.ts', 'keysScroll'],
  // the web-b blocks that need a build step first (W-GAP-WEB-REACH)
  'msdf-text': ['web-b/msdf.ts', 'msdfText'],
  'ar-viewer': ['web-b/ar.ts', 'arViewer'],
  'audio-bed': ['web-b/audio.ts', 'audioBed'],
};
/** Folders of site-runtime/fx the bans keep out of the catalogue, and
 * why; a test fails if one reaches a catalogue, skill or pool segment. */
export const FX_HELD_OUT = {
  'electric': 'glowing neon border and lightning (ui-bans 4sd s2)',
  'path-scrub': 'needs a hand-coded inline SVG path over 28 px (4sf)',
  'lanyard': 'its physics engine is 1.6 MB gzip; the page runtime may '
    + 'carry 450 KB (LIMITS.runtime)',
  'text-glyph': 'gradient sheen text and neon glitch (4se C); the '
    + 'draw-on needs an outline SVG path (4sf)',
};
/** Blocks whose picture is the mount's own <img>: that file must be
 * one of the order's files (checked by the assembler). */
export const PICTURE_HOST = ['cloth-layer', 'depth-relight', 'sdf-solid',
  'blur-lens-effects', 'distort-effects', 'distort-feedback'];
/** Blocks that read the order's pictures from the mount's own <img>s
 * (checked by tools/lib/web-runtime/fx/checks.mjs). */
export const PICTURES_IN_MOUNT = ['cursor-image', 'gallery-fx'];
/** What the model must know to use a block; added to its list line. */
export const HINTS = {
  'scene-events': 'writes the CSS variable --mf-<param> on the mount (a '
    + 'number from "from" to "to"); style the mount\'s own children with '
    + 'it, e.g. style="opacity:var(--mf-amount,1)"',
  'scene-variables': 'writes --mf-v-<name> on the mount; an <input '
    + 'type=range data-mf-set=<name>> inside the mount drives it; style '
    + 'with var(--mf-v-<name>,<value>)',
  'bg-liquid': 'draws behind the mount\'s words; give the mount a '
    + 'height (min-height) and keep the words short',
  'bg-retro': 'draws behind the mount\'s words; give the mount a height',
  'cursor-image': 'the mount\'s own <img> files are the pictures (trail: '
    + 'up to 12; burn: the first one only)',
  'gallery-fx': 'masonry: children each hold <img width height alt>; '
    + 'expand: children each hold <img alt> and a <figcaption>; panels: '
    + 'children are <div class=fx-panel> with a <button> and a '
    + '<div class=fx-body>',
  'globe': 'draws the UAE globe behind a caption; give the mount a '
    + 'height (min-height)',
  'micro-tactile': 'the mount\'s text is the button\'s label; href is a '
    + 'page of this order that a confirmed press opens',
  'nav-fx': 'the mount is the <nav>; its <a> links are the items',
  'paper-fx': 'flip: two children, data-face=front and data-face=back; '
    + 'tear: the mount is the card with a stub on its start edge',
  'site-utils': 'progress, squircle: the mount\'s text is the label; '
    + 'hide: the mount is the <header>; share: its text is the label',
  'text-cycle': 'the mount\'s own words settle from scrambled letters',
  'text-gl': 'the mount\'s own words are drawn through a shader; keep '
    + 'them short',
  'text-marks': 'mark: wrap each phrase to mark in <em>; focus: no '
    + 'markup needed',
  'text-swap': 'the phrases are the mount\'s <li> or <span> children, '
    + 'in order',
  'webcam-grid': 'a camera button the visitor must press; keep a line '
    + 'that says what the camera is for',
  'loader-intro': 'a thin strip at the foot of the screen that counts '
    + 'the bytes of the order\'s own files; it never covers the page. '
    + 'The mount holds the page\'s own lead words (kept), nothing else',
  'keys-scroll': 'props.tracks: [{target: a selector inside the mount, '
    + 'stops: [{at: 0..1 or an anchor name, look: {opacity, translateY, '
    + 'scale...}}]}], at least 2 tracks of 3 stops, stops rising; '
    + 'props.anchors: {name: 0..1} shared by every track',
  'msdf-text': 'the mount\'s own words, as real HTML, are drawn from a '
    + 'font atlas the build makes from the brand font; props.text must '
    + 'equal those words (at most 120 letters); props.font is an optional '
    + '.ttf or .otf file of the order. Give the mount a height',
  'ar-viewer': 'props.src is a plain .glb of the order (no Draco, '
    + 'meshopt or KTX2) and props.poster a picture; the viewer is inside '
    + 'the page script and adds about 200 KB gzip, so place few other '
    + '3D blocks on the page. The mount\'s words must not speak of AR: '
    + 'the block shows its own button only where the device has AR',
  'audio-bed': 'sound that waits for a visible toggle; the build makes '
    + 'the files. props.cues: [{id, voice: tick|chime|low|rise (or src: '
    + 'a sound file of the order), on: click|hover with selector (#id, '
    + '.class or tag of an element in the mount), or enter|leave with '
    + 'chapter}], props.chapters: [{id, from, to}] as 0..1 of the '
    + 'scroll, props.bed: "pad" for an ambient bed',
  'env-scene': 'draws a world behind the mount\'s text; keep the text '
    + 'light and short, on the mount',
};

// Blocks of the web-b group that no page can place, and why. The
// assembler says the reason in words; the maker is not offered them.
// None is held now: msdf-text, ar-viewer and audio-bed are placed
// through a build step (tools/lib/web-reach-b.mjs).
export const UNPLACEABLE = {};
