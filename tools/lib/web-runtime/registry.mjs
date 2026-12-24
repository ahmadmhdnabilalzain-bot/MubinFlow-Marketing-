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
  'site-form': ['markup/form.ts', 'siteForm'],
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
  'site-film': ['media/site-film.ts', 'siteFilm'],
  'scroll-film': ['media/sequence.ts', 'scrollFilm'],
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
  // the section group: the client's own markup, made into page sections
  'bento-grid': ['section/bento.ts', 'bentoGrid'],
  'compare-slider': ['section/compare.ts', 'compareSlider'],
  'stat-count': ['section/stats.ts', 'statCount'],
  'open-hours': ['section/hours.ts', 'openHours'],
  'contact-bar': ['section/bar.ts', 'contactBar'],
  'card-rail': ['section/rail.ts', 'cardRail'],
  hero: ['section/page.ts', 'heroSection'],
  'process-steps': ['section/page.ts', 'processSteps'],
  faq: ['section/page.ts', 'faqList'],
  'price-table': ['section/offer.ts', 'priceTable'],
  testimonials: ['section/offer.ts', 'testimonialCards'],
  'compare-table': ['section/offer.ts', 'compareTable'],
  'site-footer': ['section/place.ts', 'siteFooter'],
  'contact-location': ['section/place.ts', 'contactLocation'],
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
  'scene-events': 'writes --mf-<param> on the mount (a number from "from" '
    + 'to "to"); style the mount\'s children with it, e.g. '
    + 'style="opacity:var(--mf-amount,1)"',
  'scene-variables': 'writes --mf-v-<name> on the mount; an <input type=range '
    + 'data-mf-set=<name>> in the mount drives it; use '
    + 'var(--mf-v-<name>,<value>)',
  'bg-liquid': 'draws behind the words; give the mount a min-height and '
    + 'keep the words short',
  'bg-retro': 'draws behind the words; give the mount a min-height',
  'cursor-image': 'the mount\'s own <img> files are the pictures (trail: '
    + 'up to 12; burn: the first one only)',
  'gallery-fx': 'masonry: children each hold <img width height alt>; '
    + 'expand: children each hold <img alt> and a <figcaption>; panels: '
    + 'children are <div class=fx-panel> with a <button> and a '
    + '<div class=fx-body>',
  'electric': 'drawn behind the words in their own grey or paper '
    + 'colour; give the mount a min-height',
  'globe': 'behind a caption; give the mount a min-height',
  'lanyard': 'the first three children are name, role and company; '
    + 'min-height 420px or more',
  'path-scrub': 'the children are the milestones, top to bottom; draw no '
    + '<svg> of your own',
  'live-cursors': 'wrap the main content; props.on must be true and a relay '
    + 'must answer at props.relay on the site\'s own host (none '
    + 'is placed for you); only rings, no names',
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
  'loader-intro': 'a strip at the foot counting the bytes of the order\'s '
    + 'files; the mount holds the page\'s lead words, nothing '
    + 'else',
  'keys-scroll': 'props.tracks: [{target: a selector in the mount, stops: '
    + '[{at: 0..1 or an anchor name, look: {opacity, '
    + 'translateY, scale...}}]}], at least 2 tracks of 3 stops, '
    + 'rising; props.anchors: {name: 0..1} shared by all tracks',
  'msdf-text': 'the mount\'s words as real HTML are drawn from a font '
    + 'atlas made from the brand font; props.text must equal '
    + 'them; props.font is an optional '
    + '.ttf or .otf of the order; give the mount a height',
  'ar-viewer': 'props.src is a .glb of the order (Draco and meshopt '
    + 'are unpacked by the build; KTX2 textures are refused), '
    + 'props.poster a picture; it adds about '
    + '200 KB gzip, so place few other 3D blocks. The mount\'s '
    + 'words must not speak of AR: its button shows only where '
    + 'the device has AR',
  'audio-bed': 'sound behind a visible toggle; the build makes the '
    + 'files. props.cues: [{id, voice: tick|chime|low|rise (or '
    + 'src: a sound file of the order), on: click|hover with '
    + 'selector, or enter|leave with chapter}], props.chapters: '
    + '[{id, from, to}] as 0..1 of the scroll, props.bed: a sound '
    + 'file of the order for the bed',
  'env-scene': 'behind the mount\'s text; keep the text light and short',
  'style-system': 'the mount wraps the page\'s words; its colours, fonts, '
    + 'spacing and motion reach everything inside as --mf-* '
    + 'variables',
  'feature-story': 'children are <section data-feature=id> with <div '
    + 'class=fs-words> and <figure data-slot=id> holding one '
    + '<img src alt width height> of the order; two to eight',
  'bento-grid': 'three or more children, each one card; the first is '
    + 'the large one; give the cards no width of their own',
  'compare-slider': 'exactly two <img src alt width height> of the order, '
    + 'before then after, taken from the same view',
  'stat-count': 'put data-count on the element that holds each number; '
    + 'only numbers the client gave',
  'open-hours': 'one element a day with data-day="sun".."sat", '
    + 'data-open and data-close as HH:MM (or data-closed), and one '
    + '<p data-state data-open-word="Open now until {time}" '
    + 'data-closed-word="Closed now"> in the page\'s language; hours as '
    + 'the client gave them',
  'contact-bar': 'one to three <a> links the client gave: tel:, '
    + 'https://wa.me/, mailto: or a map link; short link words; place it '
    + 'once, high in the page',
  'card-rail': 'two or more children, each one card',
  hero:
    'one h1 or h2 (h2 when the page already has its h1), a short line in '
    + '<p>, one to three <a> actions the client gave, and if wanted one '
    + '<img alt width height> of a file of the order; place it first; no '
    + 'claim or figure the client did not give',
  'price-table':
    'only the client\'s filed prices, word for word: a heading, then <ul> '
    + 'of <li data-plan> with <h3>item as filed</h3> and <p '
    + 'data-price>price as filed</p>, and if wanted one <a> action; no '
    + 'other amount anywhere in it',
  testimonials:
    'only the client\'s filed testimonials, word for word: a heading with '
    + 'no figure in it, then one <figure> each with <blockquote><p>the '
    + 'words</p></blockquote> and <figcaption><cite>the name as '
    + 'filed</cite></figcaption>; nothing else in the mount',
  'process-steps':
    'a heading, then <ol> of two or more <li>, each with a short <h3> and '
    + 'one <p>; only steps the business really takes; no promised time the '
    + 'client did not give',
  faq:
    'a heading, then two or more <details>, each <summary>the '
    + 'question</summary> and <p>the answer</p>; answers only from what the '
    + 'client told us',
  'site-footer':
    'place it on a <footer>, once and last: a <div> with a short note, a '
    + '<nav> of <a> links that exist on the site, and the legal line; a '
    + 'licence number only as the client gave it',
  'contact-location':
    'a <div> with a heading and <address> as the client gave it, then a '
    + '<div> of tel:, mailto:, https://wa.me/ or map <a> links; never a '
    + 'made-up address or number',
  'compare-table':
    'a <table> with a <caption> naming what is compared, a <thead> of the '
    + 'options and <tbody> rows that start with <th>; any amount in it must '
    + 'be a filed price; compare the client\'s own options, never a named '
    + 'rival',
};

// Blocks of the web-b group that no page can place, and why. The
// assembler says the reason in words; the maker is not offered them.
// None is held now: msdf-text, ar-viewer and audio-bed are placed
// through a build step (tools/lib/web-reach-b.mjs). The owner's rule of
// 21 December: a built site has no preloader or loading screen, so the
// loader block is held back (the site QA gate also refuses any cover).
export const UNPLACEABLE = {
  'loader-intro': 'a built site has no preloader or loading screen',
  'live-cursors': 'it needs a relay on the site\'s own host, which a '
    + 'built site does not have',
  'scene-variables': 'it drives a shader block, and no shader block is '
    + 'left to place',
};

/** Blocks that never move by themselves (the page's own words laid out,
 * or what a visitor moves): a page of these alone is not sent the pause
 * control's code. */
export const NEVER_MOVES = ['live-cursors', 'open-hours', 'contact-bar',
  'faq', 'price-table', 'compare-table', 'testimonials', 'site-footer',
  'contact-location', 'process-steps', 'bento-grid', 'compare-slider',
  'card-rail', 'hero'];
