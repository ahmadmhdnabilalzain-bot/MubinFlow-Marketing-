// The craft check of a finished piece (LEDGER 4ae): motion blur on, and
// a camera move that sets a focus and an aperture, so there is depth of
// field. Each gap says what to set. Run by `--finished` and by
// `validateComposition(raw, { finished: true })`.
import type { Composition } from './schema';
import type { Refusal } from './validate';

const num = (v: unknown) => typeof v === 'number' && Number.isFinite(v);

/** What a composition lacks of a finished render; [] when it has all. */
export function finishGaps(c: Composition): Refusal[] {
  const out: Refusal[] = [];
  if (c.render.blurSamples < 2) {
    out.push({ where: 'render', message: 'no motion blur: set '
      + '"blurSamples" to 2 or more' });
  }
  const dof = c.camera.moves.some((m) => num(m.props['focus'])
    && num(m.props['aperture']) && (m.props['aperture'] as number) > 0);
  if (!dof) {
    out.push({ where: 'camera', message: 'no depth of field: a camera '
      + 'move needs "focus" and an "aperture" above 0' });
  }
  return out;
}
