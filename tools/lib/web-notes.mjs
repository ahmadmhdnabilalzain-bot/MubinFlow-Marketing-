// What the model writes under a markup block's mount (R2B): the
// client's own words, as plain HTML. The page reads them without
// script, and the block is filled from them; no sample text exists.
const LABEL = '<label><input type="checkbox"> client label</label>';
const RANGE = '<label>client label <input type="range" min="0" max="100"'
  + ' step="5" value="40"></label>';
export const NOTES = {
  'ui-micro-switch': LABEL.replace('"checkbox"', '"checkbox" checked'),
  'ui-micro-checkbox': LABEL,
  'ui-micro-range': RANGE,
  'ui-micro-stepper': RANGE.replace('range', 'number'),
  'ui-micro-input': '<label>client label</label><input type="tel"> '
    + '<small>client hint</small>',
  'ui-micro-selector': '<label>client label</label><select><option>'
    + 'client choice</option><option>client choice</option></select>',
  'ui-micro-tooltip': '<button>client words</button><span>client tip'
    + '</span>',
  'ui-micro-pagination': '<nav><a>1</a><a aria-current="page">2</a>'
    + '<a>3</a></nav> (the real page numbers)',
  'ui-micro-breadcrumb': '<nav><ol><li><a href="/">client step</a></li>'
    + '<li>client step</li></ol></nav>',
  'ui-micro-accordion': '<details><summary>client question</summary>'
    + 'client answer</details> (one per item; the technical layer adds '
    + 'the FAQPage data, so write no script)',
  'ui-micro-modal': '<button>client opener</button><h2>client title</h2>'
    + '<p>client text</p><button>client confirm</button>',
  'ui-motion-piece': '<p>client words</p>; glow-card: two lines; '
    + 'chart-bars: <ul><li data-value="0-100">client name</li></ul>; '
    + 'orb, thinking, loader-dots and assistant-pill are refused (bans)',
  'text-preset': 'the same headline as the "text" prop, which you must '
    + 'write yourself',
  'layer-stack': 'one <img src="an order file" alt="..."> per image '
    + 'layer, one <video src="an order clip"> per video layer, one <p> '
    + 'per text layer (the client\'s words), in layer order; a scene '
    + 'layer (scene sdf-solid or env-scene, with family, or shape and '
    + 'material) needs no markup but adds the 3D weight when env-scene; '
    + 'a layer may name an effect id (gaussian-blur, bloom...); a layer '
    + 'has only id, kind, colour, blend, opacity, scene, family, shape, '
    + 'material and effect: no src, its picture is the next <img> of '
    + 'the mount',
  'stylise-picture': 'the order\'s own picture as <img src="an order '
    + 'file" alt="client words">; the page gets the stylised picture',
  'video-fx-clip': 'a <p> caption in the client\'s words; "input" must '
    + 'be an order video file; the page gets a clip',
  'mockup-screen-clip': 'a <p> caption in the client\'s words; '
    + '"recording" must be an order video file; the page gets a clip',
  'mockup-still': 'a <p> in the client\'s own words, used as the '
    + 'alt text; "design" must be an order picture (png, jpg or webp), '
    + '"recipe" one of the 46 and "pose" one that recipe offers; the '
    + 'page gets a PNG of the mockup',
  'image-look': 'the order\'s own picture as <img src="an order file" '
    + 'alt="client words">; "look" is one of the 84 look slugs; the page '
    + 'gets the picture with that look, the original underneath',
  'mark-3d': 'the client\'s mark as <img src="an SVG file of the order" '
    + 'alt="client words">; props.svg is that same file (filled shapes '
    + 'only: no text, gradients, masks or filters); the page gets the '
    + 'mark as a model turning on a stage. One per page',
  'depth-relight': 'the order\'s own picture as <img src="an order '
    + 'file" alt="client words">; "light" is point, window or tri (a '
    + 'cone); the build writes the depth file, do not write one',
};
