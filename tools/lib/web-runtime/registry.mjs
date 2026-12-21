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
