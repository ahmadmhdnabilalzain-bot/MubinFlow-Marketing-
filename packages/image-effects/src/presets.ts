// What each page is: the engine behind it and the choices, colours and
// numbers that make its own look. Controls come from looks.json.
import type { MarketingOverrides } from './params';

export interface MarketingPreset extends MarketingOverrides {
  engine: string;
}

const ASCII: MarketingOverrides = { colours: { fieldColour: '#0b0c0e',
  ink: '#f2efe8', accent: '#ff7a3d' }, choices: { cellShape: 'glyph',
  colorMode: 'mono' } };

const g = (over: MarketingOverrides): MarketingPreset => ({
  engine: 'glyph', ...merge(ASCII, over) });

function merge(a: MarketingOverrides, b: MarketingOverrides):
  MarketingOverrides {
  return { nums: { ...a.nums, ...b.nums }, texts: { ...a.texts, ...b.texts },
    choices: { ...a.choices, ...b.choices },
    colours: { ...a.colours, ...b.colours } };
}

export const MARKETING_PRESETS: Record<string, MarketingPreset> = {
  'arena-glyph': g({ choices: { lightFrom: 'subject' },
    texts: { characterRamp: '0SX8' } }),
  'ascii-art-generator': g({ texts: { characterRamp: ' .:-=+*#%@' },
    colours: { fieldColour: '#16181b', ink: '#d8dde2' },
    nums: { brightness: 12 } }),
  'braille-gradient': g({ choices: { cellShape: 'braille' },
    colours: { fieldColour: '#f4f1ea', ink: '#14110f' } }),
  'code-mist': g({ texts: { characterRamp: ' .,;:/\\|{}[]()<>01' },
    colours: { ink: '#7dffb0' }, choices: { colorMode: 'mono' } }),
  'cross-stitch': g({ choices: { cellShape: 'cross',
    colorMode: 'original' }, nums: { clothGrid: 0.5 },
  colours: { fieldColour: '#efe6d2' } }),
  'grid-signal': g({ choices: { fieldFill: 'on', cellShape: 'dot' },
    nums: { cellTiles: 0.6, darkLattice: 0.7 } }),
  'halftone-generator': g({ choices: { cellShape: 'dot' },
    colours: { fieldColour: '#f6f2e8', ink: '#16120f' } }),
  'lantern-grid': g({ choices: { fieldFill: 'on', colorMode: 'duotone' },
    nums: { cellTiles: 0.8, glow: 12 } }),
  'nectar-scan': g({ choices: { scanMode: 'monochrome' },
    colours: { ink: '#ffc46b' }, nums: { scanlines: 0.4 } }),
  'tulip-study': g({ choices: { colorMode: 'duotone' },
    colours: { ink: '#ffd7e6', accent: '#e0245e' } }),
  'winged-reverie': g({ choices: { colorMode: 'original',
    lightFrom: 'subject' } }),
  'zero-bloom': g({ nums: { bloom: 0.8, glow: 16 },
    colours: { ink: '#9cd8ff' } }),
};

const D: MarketingOverrides = { colours: { foreground: '#f4f1ea',
  background: '#0d0d0f', midtoneToned: '#8a7f6a' }, choices: {
  ditherStyle: 'Bayer 4x4', colorMode: 'Mono', typeStyle: 'Print',
  splitMode: 'Text in shadows' } };

const d = (over: MarketingOverrides): MarketingPreset => ({
  engine: 'dither', ...merge(D, over) });

Object.assign(MARKETING_PRESETS, {
  'bit-plate': d({ texts: { text: 'BIT' } }),
  'cyanotype-grain': d({ choices: { colorMode: 'Tinted',
    ditherStyle: 'Atkinson' }, colours: { foreground: '#e8f1ff',
    background: '#0b2a5b' } }),
  'film-grain-effect': d({ texts: { text: '35' }, choices: {
    colorMode: 'Original', ditherStyle: 'Random' }, nums: { screenLevels: 6,
    ditherPixelSize: 1 } }),
  'flare-stipple': d({ choices: { ditherStyle: 'Random' },
    nums: { starFlares: 0.8, ditherPixelSize: 2, screenLevels: 2 } }),
  'grain-gradient': d({ choices: { colorMode: 'Tinted',
    ditherStyle: 'Interleaved noise' }, colours: { foreground: '#ffd9a0',
    background: '#3a0f2e' } }),
  'graphite-plate': d({ choices: { ditherStyle: 'Floyd-Steinberg' },
    colours: { foreground: '#d7d9db', background: '#2a2c2e' },
  texts: { text: 'GRAPHITE' } }),
  'image-dithering': d({ choices: { ditherStyle: 'Floyd-Steinberg' },
    colours: { foreground: '#ffffff', background: '#000000' } }),
  marquee: d({ choices: { typeStyle: 'Marquee' },
    texts: { text: 'MARQUEE * ' } }),
  mezzotint: d({ choices: { ditherStyle: 'Random' }, colours: {
    foreground: '#1a1410', background: '#efe6d4' } }),
  'newsprint-type': d({ choices: { ditherStyle: 'Halftone',
    colorMode: 'Tinted' }, colours: { foreground: '#1c1c1c',
    background: '#e9e3d3' }, texts: { text: 'THE DAILY NEWS ' } }),
  'numeral-field': d({ choices: { typeStyle: 'Scaled' },
    texts: { text: '0123456789' } }),
  'press-screen': d({ choices: { ditherStyle: 'Halftone',
    colorMode: 'Tinted' }, colours: { foreground: '#ff4d2e',
    background: '#f5efe2' } }),
  'silt-grain': d({ choices: { colorMode: 'Toned',
    ditherStyle: 'Atkinson' }, colours: { foreground: '#f0e0c0',
    background: '#241a12', midtoneToned: '#9c6b3f' } }),
  'silver-hound': d({ choices: { ditherStyle: 'Bayer 8x8' },
    colours: { foreground: '#e4e8ec', background: '#15181b' } }),
  'sky-lattice': d({ choices: { ditherStyle: 'Bayer 2x2',
    colorMode: 'Tinted' }, colours: { foreground: '#bfe3ff',
    background: '#0a1d4a' }, texts: { text: '+ - + ' } }),
  'stardust-rim': d({ nums: { starFlares: 1 }, choices: {
    ditherStyle: 'Bayer 8x8' }, colours: { foreground: '#fff6d8' } }),
  xerox: d({ choices: { ditherStyle: 'Random' }, nums: {
    screenLevels: 2 }, colours: { foreground: '#111111',
    background: '#fafafa' } }),
});

const gl = (style: string, over: MarketingOverrides = {}):
  MarketingPreset => ({ engine: 'glint', choices: { glintStyle: style,
  ...over.choices }, colours: { ground: '#06070a', glyphColor: '#9dffcf',
  deepIce: '#04101c', ...over.colours }, ...(over.nums ? { nums: over.nums }
    : {}) });

Object.assign(MARKETING_PRESETS, {
  'astral-dust': gl('dust'),
  'black-ice': gl('frost', { colours: { ground: '#02060d' } }),
  'gilded-weave': gl('weave', { colours: { ground: '#120c04' } }),
  'holo-default-look': gl('facets'),
  'liquid-code': gl('typography'),
  'luminous-surge': gl('surge', { colours: { ground: '#0a0408' } }),
  'opaline-echo': gl('opaline', { colours: { ground: '#0b0a10' } }),
  'prism-strands': gl('strands'),
  'prismatic-veil': gl('veil', { colours: { ground: '#050508' } }),
  'silver-moire': gl('moire', { colours: { ground: '#0a0b0d' } }),
});

const gs = (shape: string, over: MarketingOverrides = {}):
  MarketingPreset => ({ engine: 'glass', choices: { shape,
  ...over.choices }, colours: { shadow: '#10121a', light: '#fff4e0',
  bandInk: '#ff6a2b', ...over.colours }, ...(over.nums ? { nums: over.nums }
    : {}) });

const rs = (over: MarketingOverrides = {}): MarketingPreset => ({
  engine: 'riso', choices: { screenShape: 'Round dots',
    blending: 'Opaque inks', ...over.choices }, colours: { inkA: '#ff48b0',
    inkB: '#0078bf', ground: '#f6f0e4', echoTint: '#ffffff',
    ...over.colours }, ...(over.nums ? { nums: over.nums } : {}) });

const en = (over: MarketingOverrides = {}): MarketingPreset => ({
  engine: 'engrave', choices: { lineStyle: 'Straight', ...over.choices },
  colours: { ink: '#16110d', paper: '#f1e9d8', ...over.colours } });

Object.assign(MARKETING_PRESETS, {
  'fluted-glass': gs('Flutes'),
  'fluted-dusk': gs('Flutes', { colours: { shadow: '#1b0f2a',
    light: '#ffb98a', bandInk: '#ff5a3c' } }),
  'frosted-glass': gs('Pane'),
  'glass-block-default-look': gs('Blocks'),
  'liquid-glass-strips': gs('Pane'),
  'glass-drift-default-look': gs('Flutes'),
  'riso-offset': rs({ choices: { screenShape: 'Round dots' },
    colours: { inkA: '#ec2c7f', inkB: '#1a8fd6', ground: '#e9dfd6' } }),
  'riso-glow-default-look': rs({ choices: { blending: 'Additive glow',
    screenShape: 'Blocks' }, colours: { inkA: '#ff3b7a', inkB: '#2ee6ff',
    ground: '#050509' } }),
  'satin-dots': rs({ choices: { screenShape: 'Round dots' },
    colours: { inkA: '#1d1d3a', inkB: '#e8c07a', ground: '#f3ead7' } }),
  'screen-print': rs({ choices: { screenShape: 'Blocks' },
    colours: { inkA: '#e63946', inkB: '#1d3557' } }),
  'echo-blur': rs({ colours: { ground: '#06070b' } }),
  'fading-blur': rs({ choices: { screenShape: 'Blocks' },
    colours: { inkA: '#1b1b22', inkB: '#8a8a96', ground: '#f2efe9' } }),
  engraving: en({ colours: { ink: '#10161f', paper: '#ece4d0' } }),
  linocut: en({ choices: { edgeMode: 'Two-ink' },
    colours: { ink: '#14100c', paper: '#f2ead7' } }),
  'wave-lines': en({ choices: { lineStyle: 'Wave' },
    colours: { ink: '#0d1b2a', paper: '#f4efe2' } }),
});

Object.assign(MARKETING_PRESETS, {
  'anaglyph-3d': { engine: 'lens', choices: { mode: 'Anaglyph' },
    colours: { leadingFringe: '#ff3a3a', trailingFringe: '#3affff' } },
  'chroma-shift': { engine: 'lens', choices: { mode: 'Chroma Shift' },
    colours: { leadingFringe: '#ff4a4a', trailingFringe: '#4affff' } },
  'light-leak': { engine: 'lens', choices: { mode: 'Light Leak' } },
  'pixel-sort': { engine: 'signal', choices: { mode: 'Pixel Sort' } },
  'slit-scan': { engine: 'signal', choices: { mode: 'Slit Scan' } },
  'vhs-tracking': { engine: 'signal', choices: { mode: 'VHS Tracking' } },
});

const heat = { shadows: '#0a0030', lowTones: '#3b0f8a',
  lowerMidtones: '#b5179e', midtones: '#f72585', upperMidtones: '#ff7b00',
  highTones: '#ffd60a', highlights: '#fffbe6' };
const fol = { shadows: '#101a3a', lowTones: '#2e4a8f',
  lowerMidtones: '#7a6fd0', midtones: '#e07ab8', upperMidtones: '#ffa5d0',
  highTones: '#ffd7e8', highlights: '#fff4f8' };

Object.assign(MARKETING_PRESETS, {
  thermal: { engine: 'falseColour', colours: heat },
  infrared: { engine: 'falseColour', colours: fol },
  solarize: { engine: 'solarize', colours: { contourColor: '#e9edf2' } },
  emboss: { engine: 'emboss', colours: { paperColour: '#f1eee7',
    shadowTint: '#8d8a84' } },
  'crt-filter': { engine: 'crt', colours: { screenTint: '#d6ffe0' } },
  'ink-crosshatch': { engine: 'ink', choices: { mode: 'Crosshatch' },
    colours: { ink: '#0c0e12', paper: '#f7f4ec' } },
  blueprint: { engine: 'ink', choices: { mode: 'Blueprint' },
    colours: { ink: '#e6f1ff', paper: '#14407a' } },
  letterpress: { engine: 'letterpress', colours: { ink: '#1f2a44',
    shadowInk: '#c0392b', paperColour: '#f3ecdc' } },
  knit: { engine: 'knit' },
});

const term = { ink: '#6dff9a', background: '#030804' };

Object.assign(MARKETING_PRESETS, {
  'amber-oil': { engine: 'oil' },
  'stained-glass': { engine: 'stained', colours: { leadColour: '#15110d' } },
  jumbotron: { engine: 'matrix', choices: { matrixStyle: 'Jumbotron' },
    colours: { ink: '#ffb347', background: '#0a0603' } },
  'retro-matrix-default-look': { engine: 'matrix',
    choices: { matrixStyle: 'Marks' }, colours: term },
  'vignette-bloom': { engine: 'bloomMosaic', choices: {
    renderMode: 'characters', bgMode: 'solid', animate: 'off' } },
  'pixel-art-converter': { engine: 'pixelArt', colours: {
    paperColor: '#f4ecd8', color1: '#1b1a2e', color2: '#c0392b',
    color3: '#e8b04a', color4: '#3d8b6e', color5: '#3a6ea5',
    color6: '#f2e3c6' } },
  'contour-map-default-look': { engine: 'contour', colours: {
    foreground: '#eceae2', background: '#0d0f10', heroInk: '#ff3b30' } },
  'contour-type-default-look': { engine: 'contour', colours: {
    foreground: '#e9e4d4', background: '#0c0f12' } },
  'drift-lines-default-look': { engine: 'drift', colours: {
    foreground: '#1a1a2a', background: '#f2efe6' } },
  'ivory-melt': { engine: 'melt', choices: { animate: 'off' } },
  'chrome-scales-default-look': { engine: 'scales' },
  'pool-light-default-look': { engine: 'pool', colours: {
    waterColour: '#1d9bc4', lightColour: '#eaffff' } },
  'rain-reveal-default-look': { engine: 'rain', colours: {
    foreground: '#f3efe2', background: '#d9d4c4' } },
  'spectral-split-default-look': { engine: 'split' },
  'trace-motion-default-look': { engine: 'trace' },
});
