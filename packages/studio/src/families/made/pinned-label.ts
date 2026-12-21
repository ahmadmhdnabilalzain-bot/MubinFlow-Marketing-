import { defineComponent } from '../../component';
import { p, type TextValue } from '../../props';
import { trackPin } from '../track-pin';
import { DRIFTS, FOOTAGE_ID } from './kinds';

interface Props {
  text: TextValue;
  x: number;
  y: number;
  drift: string;
  dx: number;
  dy: number;
  size: number;
  color: string;
  dot: boolean;
  source: string;
  track?: string;
}

export const pinnedLabel = defineComponent<Props>({
  meta: {
    id: 'pinned-label',
    family: 'made',
    purpose: 'A label pinned to a point of the picture while the camera '
      + 'moves over it: the order makes a short clip of the plate with '
      + 'the camera drifting, follows your point through that clip with '
      + 'the tracker, and the label rides the track. Where the tracker '
      + 'loses the point the label is hidden, never held.',
    notFor: 'A point on a flat colour or sky (nothing to follow: pick a '
      + 'corner, a sign or an edge); more than one label; text longer '
      + 'than one line.',
    languages: ['en', 'ar'],
    example: { from: 0, to: 59, props: { text: { text: 'Al Quoz',
      lang: 'en' }, x: 0.5, y: 0.5, drift: 'left' } },
  },
  props: [
    p.text('text', 'The label, one line; it says which way it is read.'),
    p.num('x', 'Point to pin: share of the picture width, 0.1 to 0.9.',
      { def: 0.5, min: 0.1, max: 0.9 }),
    p.num('y', 'Point to pin: share of the picture height, 0.1 to 0.9.',
      { def: 0.5, min: 0.1, max: 0.9 }),
    p.oneOf('drift', 'How the camera moves over the picture while it is '
      + 'tracked.', DRIFTS, 'left'),
    p.num('dx', 'Label centre right of the point, px at 1080 wide.',
      { def: 0, min: -1080, max: 1080 }),
    p.num('dy', 'Label centre below the point, px at 1080 wide '
      + '(negative is above).', { def: -90, min: -1920, max: 1920 }),
    p.num('size', 'Text size in px at 1080 wide.',
      { def: 44, min: 20, max: 160 }),
    p.color('color', 'Text and dot colour.', { def: '#ffffff' }),
    p.bool('dot', 'Draw a dot on the tracked point.', { def: true }),
    p.source('source', 'Id of the footage the order made; leave it alone.',
      { def: FOOTAGE_ID }),
    p.str('track', 'Filled in by the order from the tracker; never '
      + 'write it.', { optional: true }),
  ],
  render: (pr, ctx) => pr.track ? trackPin.render({ text: pr.text,
    track: pr.track, trackFrom: 0, dx: pr.dx, dy: pr.dy, size: pr.size,
    color: pr.color, dot: pr.dot } as never, ctx) : [],
  check: (pr, env) => {
    const out: string[] = [];
    if (pr.text.text.includes('\n')) {
      out.push('property "text": pinned-label takes one line');
    }
    if (pr.track && trackPin.check) {
      out.push(...trackPin.check({ text: pr.text, track: pr.track,
        trackFrom: 0, dx: pr.dx, dy: pr.dy, size: pr.size,
        color: pr.color, dot: pr.dot } as never, env));
    }
    return out;
  },
});
