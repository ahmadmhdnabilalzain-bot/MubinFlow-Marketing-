// Which files of ours hold the same kind of thing as a HorizonX row.
// Rules are read in order; every rule that matches adds its files.
// A file is named only after reading it (see README.md). The match is
// on the slug and name of the row; `gap` says what is still missing.
const SR = 'packages/site-runtime/src';
const SS = 'packages/site-shaders/src';
const FIN = 'packages/studio/src/families/finish';
const SC = 'packages/scene-kit/src/render';

export const TECHNIQUE = {
  shader: [
    [/gradient|aurora|mesh|silk|blend|spectrum|eclipse|dusk|horizon/,
      [`${SR}/shaders/fluid-gradient.ts`, `${SS}/presets.ts`]],
    [/flow|noise|ink|smoke|vortex|current|liquid|filament|contour|topo/,
      [`${SR}/shaders/flow-field.ts`]],
    [/grain|halftone|print|dot|newsprint|television|crt|phosphor/,
      [`${SR}/shaders/film.ts`]],
    [/iridescen|holo|prism|pearl|nacre|chrome|chroma|opal|titanium/,
      [`${SR}/shaders/iridescent.ts`, `${SR}/shaders/distortion.ts`]],
    [/wave|ripple|caustic|surface|water|siri/,
      [`${SR}/shaders/ripple.ts`]],
    [/beam|streak|light|ray|bloom|flare/, [`${SS}/fx-beams.ts`]],
    [/orb|plasma|sphere|globe/, [`${SS}/fx-orb.ts`, `${SS}/fx-sphere.ts`]],
    [/glass|crystal|bismuth|gem/, [`${SS}/fx-sphere.ts`]],
    [/tunnel|fold|corridor|spire|canopy/, [`${SS}/fx-tunnel.ts`]],
    [/particle|dust|star|galaxy|swarm/,
      [`${SR}/scenes/particles.ts`, `${SR}/gpu/sim.ts`]],
    [/reveal|dissolve|melt/, [`${SR}/shaders/reveal-masks.ts`]],
  ],
  texture: [
    [/grain|film|halftone|newsprint|press|screen-print|riso|xerox|stipple/,
      [`${SR}/shaders/film.ts`, `${FIN}/grain.ts`]],
    [/chroma|anaglyph|lens|distort/, [`${SR}/shaders/distortion.ts`]],
    [/bloom|glow|halation|light-leak|flare/,
      [`${FIN}/bloom.ts`, `${FIN}/halation.ts`]],
    [/vignette/, [`${FIN}/vignette.ts`]],
    [/glitch|vhs|crt|tracking|signal|slit|pixel-sort/,
      [`${FIN}/glitch.ts`]],
    [/gradient|map|thermal|infrared|solarize|duotone|grade/,
      [`${FIN}/grade.ts`]],
    [/ripple|wave|liquid|glass|fluted|frosted|oil/,
      [`${SR}/shaders/ripple.ts`, `${SR}/interact/hover-distort.ts`]],
    [/reveal|rain/, [`${SR}/shaders/reveal-masks.ts`]],
  ],
  cursor: [
    [/dot-ring|crosshair|magnet|custom-pointer|aero|arrow|figma/,
      [`${SR}/interact/cursor.ts`]],
    [/squish|spring|rope|cloth|silk|swirl|liquid-glass|ink|smoke/,
      [`${SR}/interact/hover-distort.ts`]],
    [/magnetic|magnet-lines/, [`${SR}/interact/math.ts`]],
  ],
  mockup: [
    [/box|bag|pouch|vial|bottle|matchbox|lighter|chopsticks|carrier|mailer/,
      [`${SC}/product.ts`, `${SC}/mesh.ts`]],
    [/card|badge|lanyard|id-|signboard|banner|billboard|stage|cap|tote|t-shirt/,
      [`${SC}/product.ts`]],
  ],
  logo: [[/./, ['skills/logo-designer/SKILL.md',
    'packages/vector-kit/src/svg.ts', 'packages/brand-kit/src/geometry.ts']]],
  'tool-editor': [
    [/orb|sphere|globe|plasma|glow|bloom|black-hole|particle|galaxy|dust/,
      [`${SS}/fx-orb.ts`, `${SR}/scenes/particles.ts`]],
    [/tunnel|fold/, [`${SS}/fx-tunnel.ts`]],
    [/carousel|gallery|deck|fan|stack|shuffle|ticker|marquee|motion-/,
      [`${SS}/fx-marquee.ts`, `${SS}/fx-gallery.ts`]],
    [/tilt|card|hover-|pixel-card/, [`${SS}/fx-tilt.ts`,
      `${SR}/interact/tilt.ts`]],
    [/button|keys|slider|pill|loader|menu/,
      ['library/shadcn/ui/button.tsx']],
    [/scroll|snap|veil|hold|drift|flare/, [`${SR}/scroll/index.ts`]],
    [/cursor|trail|pointer/, [`${SR}/interact/cursor.ts`]],
    [/reveal|wipe|curtain|shutter|swing|pivot/,
      [`${SR}/shaders/reveal-masks.ts`]],
    [/distort|liquid/, [`${SR}/interact/hover-distort.ts`]],
  ],
};

/** What none of our files do for a family: the editor and its exports. */
export const FAMILY_GAP = {
  shader: { unit: 'shader-editor', reason: 'No live editor with controls '
    + 'and ranges; no MP4, React or Svelte export; no catalogue of named '
    + 'looks of this size.' },
  texture: { unit: 'image-effect-editor', reason: 'No image or video in, '
    + 'effect out editor (ASCII, dither, riso and the rest) with controls '
    + 'and PNG, JPEG, SVG, TXT export.' },
  cursor: { unit: 'cursor-library', reason: 'No library of cursor effects '
    + 'tuned live and copied as HTML, Svelte or React; ours is one ring '
    + 'cursor.' },
  mockup: { unit: 'mockup-studio', reason: 'No scene editor that places a '
    + 'design on a device or pack with camera, lights, shadow and motion '
    + 'and exports a still or a video.' },
  logo: { unit: 'placeholder-logo-library', reason: 'No browsable library '
    + 'of ready placeholder logos with copy as SVG and recolour; we build '
    + 'a real mark on the grid.' },
  'tool-editor': { unit: 'component-library', reason: 'No tuned-live '
    + 'component library with copy as HTML, React or shadcn registry '
    + 'command and prompt export.' },
};
