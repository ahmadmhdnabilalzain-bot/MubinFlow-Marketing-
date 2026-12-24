// The web half of the one list of our own pieces (own-pieces.mjs): every
// block, cursor, starter and style sheet, by what it may show. A piece
// that shows a thing takes a file for it; one not listed fails the walk.

const all = (kind, ids) => Object.fromEntries(
  ids.split(' ').map((id) => [id, kind]));

export const BLOCK_SHOWS = {
  ...all('a picture, film or model file of the order', 'alpha-loop '
    + 'ar-viewer audio-bed card-rail cloth-layer compare-slider '
    + 'cursor-image depth-relight embed-target explode-product gallery-fx '
    + 'hls-film image-look ktx2-model layer-stack mark-3d portal-scene '
    + 'scroll-film site-film '
    + 'screen-device shatter-shards stylise-picture video-fx-clip '
    + 'webcam-grid blur-lens-effects distort-effects distort-feedback '
    + 'clip-reveal clip-scrub path-scrub scroll-hscroll scroll-pin '
    + 'fx-piece atmos-hero hero feature-story testimonials'),
  ...all('light, colour or particles; a picture under it where it moves',
    'bg-retro electric glow-surfaces post-grade '
    + 'scene-events scene-sequence scene-variables particle-form '
    + 'shader-author-loop shader-extra shader-fabric shader-light '
    + 'shader-lines shader-particles shader-pattern shader-ripples '
    + 'shader-vortex shader-waves'),
  ...all('refused: it draws a liquid, a scene or a solid thing',
    'bg-liquid env-scene fluid-ink shader-sky shader-solid shader-water'),
  ...all('type, layout and interface', 'bento-grid compare-table '
    + 'contact-bar contact-location cursor-piece faq keys-scroll '
    + 'live-cursors marquee micro-tactile msdf-text nav-fx open-hours '
    + 'paper-fx price-table process-steps site-footer site-form '
    + 'site-utils stat-count style-system text-cycle text-gl text-glyph '
    + 'text-marks text-preset text-swap ui-micro-accordion '
    + 'ui-micro-breadcrumb ui-micro-checkbox ui-micro-input '
    + 'ui-micro-modal ui-micro-pagination ui-micro-range '
    + 'ui-micro-selector ui-micro-stepper ui-micro-switch '
    + 'ui-micro-tooltip ui-motion-piece'),
};

/** Cursors that stay: type, dots, lines and light. */
export const KEPT_CURSORS = ('aero-arrow custom-pointer bit-arrow ghost '
  + 'silky swirl stardust pixel-trail dot-trail text-flag click-burst '
  + 'shockwave flashlight particle-web rope squish cloth ascii-field '
  + 'magnet-lines dot-grid-warp crosshair dot-ring '
  + 'figma magnetic liquid-glass liquid-glass-trail variable-type')
  .split(' ');

export const STARTER_SHOWS = {
  ...all('the order\'s own or generated files, named by the build',
    'blender-products-starter cap-depth-starter cap-perf-starter '
    + 'spatial-starter cap-camera-starter imagery-starter'),
  ...all('type, layout, light and particles; a thing only from a file',
    'cap-aiux-starter cap-gpgpu-starter cap-physics-starter '
    + 'cap-scrollseq-starter cap-shaders-starter cap-transitions-starter '
    + 'domgl-starter kinetic-starter micro-starter'),
};

/** Environment worlds: every one is a scene drawn in code, so none is
 * placed (5bc). */
export const WORLD_SHOWS = all('refused: a scene drawn in code', 'sky coast '
  + 'dunes terrain interior abstract skyline studio arcade oasis creek fort '
  + 'gallery');

/** Effect names by what each may show; the drawn ones are refused. */
export const EFFECT_SHOWS = {
  ...all('the order\'s own pictures as cards', 'gallery chroma tunnel '
    + 'film tilt marquee wobble carousel helix'),
  ...all('light, colour and texture', 'grain mesh noise beams'),
};

/** Style sheets are layout, type and colour only; by folder. */
export const SHEET_FOLDERS = [
  'tools/lib/site-build', 'tools/lib/site-build/blocks',
  'tools/lib/site-build/blocks/cinematic',
  'tools/lib/site-build/blocks/editorial',
  'tools/lib/site-build/blocks/precision', 'tools/lib/site-build/pages',
  'tools/lib/site-build/story'];
export const SHEETS = ('base.css stage-flow.css stage.css scenes.css '
  + 'not-found.css media.css bento.css common.css compare.css figures.css '
  + 'footer.css object.css pricing.css proof.css story.css switch.css '
  + 'tablet.css timeline.css type.css legal-page.css plain.css '
  + 'contact.css window.css frame.css about.css product.css '
  + 'story-about.css story-product.css story-parts.css').split(' ');
