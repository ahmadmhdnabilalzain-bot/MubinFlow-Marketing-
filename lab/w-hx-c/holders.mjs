// Our holders and gaps, by kind of thing. Every path is read from the
// repository by the catalogue test; a path that is missing fails it.
// `ours` lists files that really do the same kind of thing; `gap` says
// what is missing and which kind of unit would close it.
const SS = 'packages/site-shaders/src';
const g = (reason, unit) => ({ gap: { reason, unit } });
const o = (...files) => ({ ours: files });

export const P = {
  effects: { ...o(`${SS}/effects.ts`, `${SS}/export.ts`),
    ...g('HTML export only; no React or Svelte export, and far fewer '
      + 'tunable pieces than HorizonX shows', 'w-effects-frameworks') },
  orb: { ...o(`${SS}/fx-orb.ts`, `${SS}/export.ts`),
    ...g('one orb effect; no studio of tunable orbs, no React or Svelte',
      'w-hx-orbs') },
  sphere: { ...o(`${SS}/fx-sphere.ts`, `${SS}/export.ts`),
    ...g('blob and glass spheres only; no particle sphere, no React or '
      + 'Svelte export', 'w-hx-orbs') },
  gallery: { ...o(`${SS}/fx-gallery.ts`, `${SS}/export.ts`),
    ...g('one gallery and one carousel effect; HorizonX has dozens of '
      + 'variants and three export formats', 'w-hx-tool-library') },
  carousel: { ...o(`${SS}/fx-marquee.ts`, `${SS}/export.ts`),
    ...g('one carousel and one marquee effect; HorizonX has dozens of '
      + 'variants and three export formats', 'w-hx-tool-library') },
  tunnel: { ...o(`${SS}/fx-tunnel.ts`, `${SS}/export.ts`),
    ...g('one tunnel effect; HTML export only', 'w-hx-tool-library') },
  tilt: { ...o(`${SS}/fx-tilt.ts`, `${SS}/export.ts`),
    ...g('tilt and wobble only; no pointer-physics set, HTML only',
      'w-hx-tool-library') },
  beams: { ...o(`${SS}/fx-beams.ts`, `${SS}/export.ts`),
    ...g('one light-beams effect; HTML export only',
      'w-hx-tool-library') },
  film: { ...o(`${SS}/fx-film.ts`, `${SS}/export.ts`),
    ...g('one film-grain effect; no still-image or video exporter',
      'w-hx-texture-editor') },
  micro: { ...o('library/shadcn/README.md', 'skills/web-library/SKILL.md'),
    ...g('static accessible components only; no tunable animated '
      + 'micro-interaction generator with a controls panel and React, '
      + 'Svelte and HTML export', 'w-hx-tool-library') },
  texture: g('no image or video effect editor (ASCII, halftone, dither, '
    + 'CRT) and no PNG, JPEG, MP4, PNG sequence, SVG or text export of a '
    + 'tuned look; our film effect is a card strip, not a filter on '
    + 'client media', 'w-hx-texture-editor'),
  shader: { ...o(`${SS}/effects.ts`, `${SS}/presets.ts`),
    ...g('twelve effects against HorizonX\'s many; HTML export only; no '
      + 'pointer-following fields', 'w-effects-frameworks') },
  mockup: g('Blender product renders from measurements exist '
    + '(packages/scene-kit), but nothing places a screen design on a '
    + 'phone, laptop or card model, with angle, light, backdrop, '
    + 'keyframes, PNG, JPG, MP4 or an HTML embed', 'w-hx-mockup-editor'),
  cursor: g('no cursor effect kit: nothing tunes, previews or exports a '
    + 'pointer effect as HTML, Svelte or React', 'w-hx-cursor-kit'),
  sound: { ...o('packages/media-gen/src/eleven-sound.ts',
    'packages/piece-make/src/sound.ts', 'agents/sound-designer/agent.md'),
    ...g('we make a sound to order; no browsable library of thousands of '
      + 'ready UI, game and impact sounds to preview and download as WAV '
      + 'or MP3', 'w-hx-sound-library') },
  icon: g('no icon library or icon editor: nothing lists, previews or '
    + 'exports a set of icons as SVG, font or code', 'w-hx-icon-library'),
  logo: { ...o('agents/logo-designer/agent.md',
    'packages/vector-kit/src/wordmark.ts',
    'packages/contract/src/marketing-art-logo-routes.ts'),
    ...g('we design a real logo per client; no free placeholder-logo '
      + 'library for mockups', 'w-hx-placeholder-logos') },
  game: g('no game asset kit: weapons, characters, props, sprites or '
    + 'game UI as ready files', 'w-hx-game-assets'),
  model3d: { ...o('packages/asset-pipe/src/index.ts',
    'packages/scene-kit/src/index.ts'),
    ...g('procedural models and a GLB pipeline exist; no library of '
      + 'ready GLB models to browse, preview and download',
      'w-hx-3d-library') },
  env3d: { ...o('lab/cap-gpgpu/README.md', 'lab/cap-camera/README.md',
    'skills/web-library/open-3d-threejs.md'),
    ...g('lab proofs and know-how for real-time three.js scenes exist; '
      + 'no library of finished scenes for heroes with a live demo and '
      + 'source', 'w-hx-3d-library') },
  svg3d: g('scene-kit extrudes sketch profiles in Blender; nothing '
    + 'takes an uploaded SVG, extrudes it with materials and light in '
    + 'the browser and exports GLB or an HTML scene',
    'w-hx-svg-to-3d'),
  catalogue: { ...o('skills/web-library/SKILL.md',
    'library/shadcn/README.md'),
    ...g('we build each page for the client; no shelf of ready templates, '
      + 'sections, UI kits or dashboards to browse and download',
      'w-hx-templates-library') },
  designsystem: { ...o('packages/brand-kit/src/design-md.ts',
    'skills/web-library/design-md.md'),
    ...g('we write a DESIGN.md per brand; no shelf of ready design '
      + 'systems to download', 'w-hx-templates-library') },
  figma: g('we output no Figma files, no copy-to-Figma and no Figma '
    + 'plugin', 'w-hx-figma-output'),
  mcp: g('we run no MCP server: an outside agent cannot search, inspect '
    + 'or export our work through tools', 'w-hx-mcp-server'),
  search: g('no brief-aware natural-language search of a library',
    'w-library-search'),
  prompt: g('no Copy Prompt: nothing writes the current setup of a '
    + 'piece as a ready prompt for an outside AI tool', 'w-hx-mcp-server'),
  apps: g('no desktop app and no Claude or ChatGPT app for our work',
    'w-hx-app-connectors'),
  content: o('skills/seo-specialist/SKILL.md',
    'skills/copywriter/SKILL.md', 'agents/seo-specialist/agent.md'),
  legal: o('skills/compliance/licence-record.md',
    'packages/asset-pipe/src/licences.ts', 'packages/signup/src/terms-plain.ts'),
  pricing: o('org/prices.json', 'packages/pay-stripe/src/index.ts'),
  a11y: o(`${SS}/export.ts`, `${SS}/fallback.ts`, `${SS}/budget.ts`),
  i18n: g('HorizonX shows eight non-UAE language versions; LEDGER 4fq '
    + 'limits us to UAE (Arabic and English): the lead asks the owner',
  'w-hx-owner-4fq'),
  reach: o('skills/cro-specialist/SKILL.md'),
  scroll: { ...o('packages/scroll-kit/src/index.ts',
    'packages/motion-html/src/index.ts') },
  video: o('packages/motion-html/src/index.ts',
    'packages/video-tools/src/index.ts'),
  creators: g('no creator programme: no way for outside designers to '
    + 'publish pieces to our library and be paid per batch',
  'w-hx-creator-program'),
  rival: o('packages/rival-find/src/index.ts',
    'packages/web-read/src/index.ts', 'packages/web-capture/src/index.ts'),
  support: o('skills/account-manager/SKILL.md'),
  upgrade: o('packages/site-workspace/src/confine.ts',
    'skills/website-guide/SKILL.md'),
  quality: o('packages/site-judge/src/a11y.ts',
    'packages/site-audit/src/audit.ts'),
  community: g('no member community feed for sharing builds',
    'w-hx-community'),
  oss: g('we publish no open-source drops, checklist or agent plugin',
    'w-hx-mcp-server'),
  unseen: g('named in llms.txt but no public page was found (404 at '
    + '/design-studio, /palettes, /palette-colors): what they do is not '
    + 'known', 'w-hx-study-followup'),
  affiliate: g('no affiliate programme or referral tracking for our '
    + 'service', 'w-hx-creator-program'),
  registry: g('no shadcn-compatible registry of free components that an '
    + 'outside project installs with one command', 'w-hx-mcp-server'),
  ai: o('skills/web-developer/frameworks/ai-assisted-design.md',
    'skills/web-developer/SKILL.md'),
};

export const TOOL_WORDS = [
  [/orb|plasma|singularity/, 'orb'], [/sphere|globe|ball/, 'sphere'],
  [/carousel|marquee|ribbon|lanyard/, 'carousel'],
  [/gallery|album|photo/, 'gallery'], [/tunnel/, 'tunnel'],
  [/tilt|wobble|magnetic|spring/, 'tilt'],
  [/beam|ray|light/, 'beams'], [/film|grain|crt|vhs/, 'film'],
];

export const COLLECTION_FAMILY = {
  'tailwind-ui-kits': 'ui-kit', 'react-templates': 'template',
  'dashboard-templates': 'dashboard', 'figma-templates': 'template',
  'landing-page-design': 'template', 'saas-templates': 'template',
  'ecommerce-templates': 'template', 'html-templates': 'template',
  'agency-templates': 'template', 'portfolio-templates': 'template',
  'vibe-coding-templates': 'template', 'design-systems': 'design-system',
  'hero-sections': 'section', 'bento-grids': 'section',
  'pricing-sections': 'section', 'footers': 'section',
  'quotes-testimonials': 'section', 'ai-orbs': 'orb',
  'cursor-effects': 'cursor', '3d-web-design': '3d-site',
  'webgl-experiences': '3d-site', '3d-globes': '3d-site',
  '3d-mockups': 'mockup', 'logo-templates': 'logo',
  'game-ui': 'game-asset', 'game-weapons': 'game-asset',
  'game-props': 'game-asset', 'game-vehicles': 'game-asset',
  'game-environments': 'game-asset', 'game-materials': 'game-asset',
  'sci-fi-game-assets': 'game-asset', 'video-backgrounds': 'texture',
  'dither-effects': 'texture', 'halftone-effects': 'texture',
  'retro-crt-effects': 'texture', 'ascii-art': 'texture',
  'holographic-effects': 'shader', 'gradient-backgrounds': 'shader',
  'glow-effects': 'shader', 'light-rays-effects': 'shader',
  'particle-effects': 'shader',
};
