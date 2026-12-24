import { defineComponent } from '../../component';
import { p } from '../../props';
import { FLIGHTS_3D, LAYER_ID, SUBJECTS_3D } from './kinds';
import { playLayer, type Play } from './play';

interface Props extends Play {
  subject: string;
  text?: string;
  file?: string;
  lang?: string;
  flight: string;
  light: string;
}

export const scene3d = defineComponent<Props>({
  meta: {
    id: 'scene-3d',
    family: 'made',
    purpose: 'A lit 3D subject over the picture, filmed by a moving '
      + 'camera: the client\'s own model or a line of extruded type, with '
      + 'the camera orbiting, pushing in or flying a curved path through '
      + 'keys. The order renders the shot with the 3D engine and this '
      + 'plays the frames with their alpha.',
    notFor: 'An object built from shapes (refused on orders); type longer '
      + 'than 24 letters; a shot that must show the brand\'s real '
      + 'product (a supplied picture does that). A client\'s own model '
      + 'is subject "file" with its id.',
    languages: ['en', 'ar'],
    example: { from: 0, to: 59, props: { subject: 'text', text: 'Dubai',
      lang: 'en', flight: 'spline' } },
  },
  props: [
    p.oneOf('subject', 'What stands in the shot.', SUBJECTS_3D),
    p.str('text', 'For subject text: the line to extrude, up to 24 '
      + 'letters, one line.', { optional: true }),
    p.str('file', 'For subject file: the id of the client\'s own GLB '
      + 'kept with the order.', { optional: true }),
    p.oneOf('lang', 'For subject text: en or ar (Arabic keeps its '
      + 'joins).', ['en', 'ar'], 'en'),
    p.oneOf('flight', 'The camera: orbit round it, push in, spline '
      + '(a curved flight through three keys) or still.', FLIGHTS_3D,
    'orbit'),
    p.oneOf('light', 'sweep moves one light across it; hold keeps it '
      + 'still.', ['sweep', 'hold'], 'sweep'),
    p.source('source', 'Id of the source the order made for this clip; '
      + 'leave it alone.', { def: LAYER_ID }),
    p.num('opacity', 'Strength, 0.1 to 1.', { def: 1, min: 0.1, max: 1 }),
    p.oneOf('blend', 'How it joins the picture.', ['normal', 'screen',
      'soft-light', 'multiply'], 'normal'),
  ],
  render: (pr, ctx) => playLayer(pr, ctx),
  check: (pr) => {
    if (pr.subject === 'file') return pr.file ? [] : ['property "file": '
      + 'subject "file" needs the id of the client\'s model'];
    if (pr.file) return ['property "file": only subject "file" takes '
      + 'a file'];
    if (pr.subject !== 'text') return pr.text ? ['property "text": only '
      + 'subject "text" takes text'] : [];
    const t = pr.text ?? '';
    return !t.trim() ? ['property "text": subject "text" needs the line '
      + 'to extrude'] : t.length > 24 || t.includes('\n') ? ['property '
      + '"text": one line of at most 24 letters'] : [];
  },
});
