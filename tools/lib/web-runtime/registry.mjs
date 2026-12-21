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
};
