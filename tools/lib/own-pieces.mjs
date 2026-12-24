// One list of our own pieces and what each may show (5ad, 4sf, 4tn).
// A piece that shows a thing takes a file for it. A piece that is not
// on the list is refused, and a test walks every piece against it.

/** Why a component is off every film road. */
export const REFUSED_COMPONENTS = {
  puppet: 'it draws a character in code',
  'puppet-figure': 'it draws a person in code',
  'geo-globe': 'it draws a globe in code',
  'geo-route': 'it draws a map of places in code',
  glow: 'it draws a light field in code',
  particles: 'it draws a particle picture in code',
  physics2d: 'it draws objects in code and drops them',
};

const all = (kind, ids) => Object.fromEntries(
  ids.split(' ').map((id) => [id, kind]));

/** Studio components that stay, by what each may show. */
export const COMPONENT_SHOWS = {
  ...all('type', 'headline kinetic-line highlight counter bilingual-pair '
    + 'caption fact-list text-mask line-rise word-cascade phrase-stack '
    + 'active-caption text-range write-on text-warp gfx-badge gfx-counter '
    + 'gfx-callout lower-third end-card'),
  ...all('type', 'recipe-hook-rise recipe-hook-cascade recipe-price-count '
    + 'recipe-offer-badge recipe-list-reveal recipe-proof-figure '
    + 'recipe-key-word recipe-close-card recipe-name-strap '
    + 'recipe-bilingual-line'),
  ...all('the order\'s own picture or film file', 'picture overlay '
    + 'mask-reveal split-grid speed-ramp text-matte cutout-in-scene '
    + 'track-pin pinned-label'),
  ...all('a supplied plate, moved', 'liquid-flow'),
  ...all('lines and marks: a chart, a diagram, a box or a circle',
    'gfx-stroke gfx-chart data-bar-race flow-diagram path-morph'),
  'scene-3d': 'extruded type, or the order\'s own model file',
};

/** Cursors that draw an object, a hand, a creature, liquid, smoke or
 * cloth: no page is offered them. Type and dot cursors stay. */
export const DRAWN_CURSORS = ['y2k-bunny', 'y2k-cherry', 'kitty', 'peepers',
  'butterfly', 'eyes', 'bit-pencil', 'spring-chain', 'y2k-arrow',
  'bit-heart', 'y2k-heart-arrow', 'y2k-star', 'fluid', 'fluid-smoke',
  'ink-fluid', 'cloth', 'dot-trail',
  'stardust', 'particle-web', 'ascii-field', 'swirl',
  'pixel-trail', 'click-burst', 'dot-grid-warp', 'ghost', 'silky', 'rope',
  'squish', 'magnet-lines', 'aero-arrow', 'custom-pointer'];

/** Shaders that draw a liquid or a solid thing themselves (5bc). */
export const DRAWN_SHADERS = ['melt-metaballs', 'facet-gem-smoke',
  'ember-plume', 'swell-layers', 'dune-bands'];

/** Blender templates, by what each may show. The gems and tower ones
 * refuse to build a stone or a tower of their own. */
export const TEMPLATE_SHOWS = {
  'tpl_turntable.py': 'the order\'s own model file, turning',
  'tpl_gems.py': 'a supplied stone model in close-up, or nothing',
  'tpl_tower.py': 'refused: it builds a tower from shapes',
  'tpl_title.py': 'a title shaped from a font file',
  'tpl_util.py': 'light, camera and render settings; no piece',
};
