// What we hold for each family, read from the files named here. Every
// file is checked to exist when rows are built. `gap` is set where a
// part of the kind of thing is not held; a row may have both.
const G = (reason, unit) => ({ reason, unit });

export const OURS = {
  sound: {
    ours: ['packages/media-gen/src/eleven-sound.ts',
      'skills/sound-designer/SKILL.md', 'skills/elevenlabs/SKILL.md',
      'packages/audio-check/src/loudness.ts'],
    gap: G('We make a sound on request (mp3, 0.5 to 30 s, loop flag) and '
      + 'judge its loudness, but hold no library of ready licensed sound '
      + 'files: no WAV and MP3 pair, no per-file licence and README, no '
      + 'browsable index, no voice packs.', 'sound-library'),
  },
  'game-asset': {
    ours: ['packages/asset-pipe/src/procedural/bottle.ts',
      'packages/asset-pipe/src/optimise.ts',
      'packages/scene-kit/src/textures/pbr.ts',
      'packages/scene-kit/src/checks/gltf.ts', 'skills/blender/SKILL.md'],
    gap: G('We build three procedural models, optimise and check glTF, '
      + 'and make PBR textures, but hold no library of real-scale props '
      + 'at scale and no GLB, FBX and Blender export per prop.',
    '3d-prop-library'),
  },
  shader: {
    ours: ['packages/site-shaders/src/effects.ts',
      'packages/site-shaders/src/export.ts',
      'packages/site-runtime/src/shaders/fluid-gradient.ts'],
    gap: G('We hold a set of shader effects with an HTML export; no '
      + 'React and WebGL2 component export, and no editor with dozens of '
      + 'props per shader.', 'w-effects-frameworks'),
  },
  cursor: {
    ours: ['packages/site-runtime/src/interact/cursor.ts',
      'packages/site-runtime/src/interact/hover-distort.ts'],
    gap: G('A ring cursor and hover distortion exist; no trail or '
      + 'particle cursor family with an export.', 'cursor-effects'),
  },
  orb: {
    ours: ['packages/site-shaders/src/fx-orb.ts'],
    gap: G('One orb effect exists; no orb studio with controls.',
      'orb-studio'),
  },
  section: {
    ours: ['skills/web-library/SKILL.md',
      'packages/site-runtime/src/hero3d.ts',
      'packages/site-workspace/src/service.ts'],
    gap: G('Sections are built per brief in code; no Figma source and no '
      + 'catalogue of finished sections to browse.', 'section-library'),
  },
  component: {
    ours: ['library/shadcn/README.md',
      'packages/site-runtime/src/index.ts'],
    gap: G('shadcn components are held; no Figma components and no '
      + 'catalogue of themed examples.', 'component-library'),
  },
  template: {
    ours: ['skills/website-guide/SKILL.md',
      'packages/site-workspace/src/service.ts',
      'packages/social-templates/package.json'],
    gap: G('A whole site is made through the coded flow from a brief; no '
      + 'catalogue of ready templates and no Figma app-screen source.',
    'template-library'),
  },
  dashboard: {
    ours: ['packages/site-workspace/src/service.ts',
      'skills/web-developer/SKILL.md'],
    gap: G('Dashboards can be built through the coded flow; no Figma '
      + 'source, no catalogue of dashboard concepts.',
    'dashboard-library'),
  },
  'ui-kit': {
    ours: ['library/shadcn/README.md', 'packages/brand-kit/src/design-md.ts'],
    gap: G('Component and token kits exist; no finished UI kits per '
      + 'screen type.', 'ui-kit-library'),
  },
  'design-system': {
    ours: ['packages/brand-kit/src/design-md.ts',
      'skills/web-library/design-md.md'],
    gap: G('DESIGN.md and tokens are held; no industry design systems '
      + 'with Figma source.', 'design-system-library'),
  },
  '3d-site': {
    ours: ['packages/site-runtime/src/hero-scene.ts',
      'packages/site-runtime/src/scenes/particles.ts',
      'packages/scroll-kit/src/index.ts'],
    gap: G('Hero scenes and particles exist; no full-screen procedural '
      + 'three.js environments (grass, water, interiors, skies).',
    'env-3d'),
  },
  icon: {
    ours: ['packages/vector-kit/README.md'],
    gap: G('Vector tools exist; no icon set (open or own) to export.',
      'icon-set'),
  },
  logo: {
    ours: ['skills/logo-designer/SKILL.md',
      'packages/vector-kit/README.md', 'packages/brand-kit/package.json'],
    gap: G('Logos and identities are made per client; no brand asset '
      + 'pack with mockups per brand.', 'brand-pack'),
  },
  'image-effect': {
    ours: ['packages/media-gen/README.md',
      'packages/site-shaders/src/fx-art.ts'],
    gap: G('Pictures are generated per brief; no ready imagery pack.',
      'imagery-pack'),
  },
  other: {
    ours: ['packages/media-gen/README.md',
      'packages/motion-html/README.md'],
    gap: G('Motion and film are made per brief; no stock motion clip '
      + 'library.', 'motion-clip-library'),
  },
};
