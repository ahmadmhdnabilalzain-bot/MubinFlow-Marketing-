// The blocks a page can run, by catalogue id: the adapter file and
// export. A block of the catalogue that is not here is refused in
// words by the assembler (it has no page runtime yet).
const SHADER = ['sky', 'aurora', 'water', 'fabric', 'vortex', 'light',
  'pattern', 'solid', 'particles', 'lines', 'ripples', 'waves'];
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
  'style-system': ['markup/style.ts', 'styleSystem'],
  'feature-story': ['markup/story.ts', 'featureStory'],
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
  // the fx group (W-CAPC-WIRE): one block a folder of site-runtime/fx; every
  // folder is a block now (FX_HELD_OUT is empty)
  'bg-liquid': ['fx/backgrounds.ts', 'bgLiquid'],
  'bg-retro': ['fx/backgrounds.ts', 'bgRetro'],
  'cursor-image': ['fx/cursor.ts', 'cursorImage'],
  'cursor-piece': ['fx/cursor-piece.ts', 'cursorPiece'],
  'fx-piece': ['fx/fx-piece.ts', 'fxPiece'],
  'gallery-fx': ['fx/gallery.ts', 'galleryFx'],
  'electric': ['fx/electric.ts', 'electric'],
  'globe': ['fx/globe.ts', 'globe'],
  'glow-surfaces': ['fx/glow.ts', 'glowSurfaces'],
  'live-cursors': ['fx/presence.ts', 'liveCursors'],
  'micro-tactile': ['fx/micro.ts', 'microTactile'],
  'lanyard': ['fx/lanyard.ts', 'lanyard'],
  'nav-fx': ['fx/nav.ts', 'navFx'],
  'path-scrub': ['fx/pathscrub.ts', 'pathScrub'],
  'paper-fx': ['fx/paper.ts', 'paperFx'],
  'site-utils': ['fx/utils.ts', 'siteUtils'],
  'text-cycle': ['fx/text.ts', 'textCycle'],
  'text-gl': ['fx/text.ts', 'textGl'],
  'text-glyph': ['fx/glyph.ts', 'textGlyph'],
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
  // the scroll group (parity-scroll-block): the mount's own children
  'clip-reveal': ['scroll.ts', 'clipReveal'],
  'marquee': ['scroll.ts', 'marquee'],
  'scroll-hscroll': ['scroll.ts', 'scrollHscroll'],
  'scroll-pin': ['scroll.ts', 'scrollPin'],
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
export const FX_HELD_OUT = {};
/** Blocks whose picture is the mount's own <img>: that file must be
 * one of the order's files (checked by the assembler). */
export const PICTURE_HOST = ['cloth-layer', 'depth-relight', 'sdf-solid',
  'blur-lens-effects', 'distort-effects', 'distort-feedback'];
/** Blocks that read the order's pictures from the mount's own <img>s
 * (checked by tools/lib/web-runtime/fx/checks.mjs). */
export const PICTURES_IN_MOUNT = ['cursor-image', 'gallery-fx',
  'feature-story'];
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
  'cursor-piece': 'the mount\'s own content stays as it is; tune: '
    + 'colour0 to colour2 (hex, never beige), size, speed and the '
    + 'cursor\'s own sliders (a refusal lists them)',
  'fx-piece': 'behind the mount\'s words; give it a height; colours: '
    + '2 to 6 hex, ground first; tunnel, helix, tilt need 1 to 12 <img '
    + 'src alt> of the order in the mount; orb is refused (bans)',
  'clip-reveal': 'the mount\'s children are what is uncovered; write '
    + '2 or more',
  'marquee': 'the children are short items (words or logos); write '
    + 'enough for one screen width',
  'scroll-hscroll': 'the children are cards of a set width (a min-width '
    + 'or width in px); 3 or more',
  'scroll-pin': 'the children are what stays on screen; style them with '
    + 'var(--pin) (0 to 1); with steps they appear in turn and must fit '
    + 'one screen',
  'gallery-fx': 'masonry: children each hold <img width height alt>; '
    + 'expand: children each hold <img alt> and a <figcaption>; panels: '
    + 'children are <div class=fx-panel> with a <button> and a '
    + '<div class=fx-body>',
  'electric': 'a hairline bolt or border drawn behind the mount\'s '
    + 'words, in the words\' own grey or paper colour; give the mount a '
    + 'height (min-height)',
  'globe': 'draws the UAE globe behind a caption; give the mount a '
    + 'height (min-height)',
  'lanyard': 'the first three children are the badge\'s name, role and '
    + 'company; give the mount a height (min-height 420px or more)',
  'path-scrub': 'the mount\'s children are the milestones, top to '
    + 'bottom; a line is drawn through them as the visitor scrolls; '
    + 'draw no <svg> of your own',
  'live-cursors': 'wrap the page\'s main content; props.on must be true '
    + 'and a relay must answer at props.relay on the site\'s own host '
    + '(none is placed for you); visitors see only rings, no names',
  'micro-tactile': 'the mount\'s text is the button\'s label; href is a '
    + 'page of this order that a confirmed press opens',
  'nav-fx': 'the mount is the <nav>; its <a> links are the items',
  'paper-fx': 'flip: two children, data-face=front and data-face=back; '
    + 'tear: the mount is the card with a stub on its start edge; '
    + 'corner: the mount is the sticker whose corner peels; '
    + 'props.flap is a grey or brand colour for its back, never beige',
  'site-utils': 'progress, squircle: the mount\'s text is the label; '
    + 'hide: the mount is the <header>; share: its text is the label; '
    + 'keys: its text names the shortcuts (J down, K up, / search)',
  'text-cycle': 'the mount\'s own words settle from scrambled letters',
  'text-gl': 'the mount\'s own words are drawn through a shader; keep '
    + 'them short',
  'text-glyph': 'split: the words\' ghost copies jitter a few times '
    + 'then settle; outline: the words wipe on as a hairline outline '
    + 'then fill. The mount\'s own text lines are used as written',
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
  'style-system': 'the mount wraps the page\'s words and wears the '
    + 'style: its colours, fonts, spacing and motion reach everything '
    + 'inside it as --mf-* variables',
  'feature-story': 'children are <section data-feature=id> with a '
    + '<div class=fs-words> and a <figure data-slot=id> holding one '
    + '<img src alt width height> of the order; two to eight features',
};

// Blocks of the web-b group that no page can place, and why. The
// assembler says the reason in words; the maker is not offered them.
// None is held now: msdf-text, ar-viewer and audio-bed are placed
// through a build step (tools/lib/web-reach-b.mjs).
export const UNPLACEABLE = {};
