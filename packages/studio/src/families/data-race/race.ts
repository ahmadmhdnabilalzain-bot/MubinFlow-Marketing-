// A ranking bar race: rows of a ranking that grow, overtake and
// settle over a series of steps, on one fixed scale, in a solid panel.
import { defineComponent } from '../../component';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import { exitFade, safeHeight, safeWidth } from '../../textkit';
import {
  enterOf, figure, mix, panelNode, panelTop, textAt, type Look,
} from '../graphics/chartkit';
import {
  endOf, parseSteps, ranksOf, scaleOf, slotOf, titleIndex, valuesAt,
  type Timing,
} from './racekit';

interface Props {
  values: string;
  labels: TextValue[];
  stepLabels: TextValue[];
  max?: number;
  highlight: number;
  decimals: number;
  unit?: string;
  y: number;
  panel: string;
  bar: string;
  accent: string;
  color: string;
  digits: 'western' | 'eastern';
  stepFrames: number;
  delay: number;
  exitFrames: number;
}

const PAD = 36;
const HEAD = 104;
const MAX_ROWS = 12;
const MAX_NAME = 26;

const timing = (pr: Props): Timing =>
  ({ stepFrames: pr.stepFrames, delay: pr.delay });

const look = (pr: Props): Look => ({ panel: pr.panel, bar: pr.bar,
  accent: pr.accent, text: pr.color, digits: pr.digits });

/** The rows area and the panel height for n rows in the safe zone. */
export function heights(ctx: Ctx, n: number): { area: number; panel: number } {
  const room = safeHeight(ctx) - HEAD - PAD * 2;
  const area = Math.min(room, n * 118);
  return { area, panel: area + HEAD + PAD * 2 };
}

function rowNodes(
  ctx: Ctx, pr: Props, steps: number[][], lk: Look,
): StudioNode[] {
  const n = pr.labels.length;
  const vals = valuesAt(steps, timing(pr), ctx.frame);
  const ranks = ranksOf(vals);
  const top = scaleOf(steps, pr.max);
  const rtl = pr.labels[0]?.lang === 'ar';
  const w = safeWidth(ctx) - PAD * 2;
  const labelW = w * 0.3;
  const valueW = w * 0.2;
  const room = w - labelW - valueW;
  const { area } = heights(ctx, n);
  return vals.flatMap((v, i) => {
    const s = slotOf(ranks[i] as number, n, area);
    const y = PAD + HEAD + s.top;
    const px = Math.min(36, s.height * 0.6);
    const ty = y + (s.height - px * 1.3) / 2;
    const len = Math.max(0, (v / top) * room);
    const edge = rtl ? PAD + w - labelW : PAD + labelW;
    const left = rtl ? edge - len : edge;
    const on = i === pr.highlight || pr.highlight < 0;
    const gap = 14;
    return [
      textAt(ctx, `l${i}`, pr.labels[i] as TextValue, { y: ty, px,
        weight: 400, x: rtl ? edge : PAD, w: labelW, color: lk.text,
        align: rtl ? 'right' : 'left' }),
      { key: `b${i}`, tag: 'div', style: { position: 'absolute', left,
        top: y, width: len, height: s.height, borderRadius: s.height / 2,
        background: on ? lk.accent : mix(lk.panel, lk.bar, 0.9) } },
      textAt(ctx, `v${i}`, figure(v, pr.decimals, pr.unit ?? '', lk.digits),
        { y: ty, px, weight: 700, color: lk.text,
          x: rtl ? left - gap - (valueW - gap) : left + len + gap,
          w: valueW - gap, align: rtl ? 'right' : 'left' }),
    ] as StudioNode[];
  });
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const steps = parseSteps(pr.values);
  const lk = look(pr);
  const { panel } = heights(ctx, pr.labels.length);
  const w = safeWidth(ctx) - PAD * 2;
  const title = pr.stepLabels[titleIndex(timing(pr), steps.length,
    ctx.frame)] as TextValue;
  const kids = [textAt(ctx, 'title', title, { x: PAD, y: PAD, w, px: 54,
    weight: 700, color: lk.text, align: 'center' }),
  ...rowNodes(ctx, pr, steps, lk)];
  return [panelNode(ctx, panelTop(ctx, pr.y, panel), panel, lk, kids,
    enterOf(ctx), exitFade(ctx, pr.exitFrames))];
}

function shape(pr: Props, steps: number[][]): string[] {
  const out: string[] = [];
  const n = pr.labels.length;
  if (n < 2 || n > MAX_ROWS) {
    out.push(`property "labels": a bar race takes 2 to ${MAX_ROWS} rows, `
      + `not ${n}`);
  }
  if (steps.length < 2 || steps.length > 12) {
    out.push('property "values": a race takes 2 to 12 steps, not '
      + `${steps.length}`);
  }
  const ragged = steps.findIndex((r) => r.length !== n);
  if (ragged >= 0) {
    out.push(`property "values": step ${ragged + 1} has `
      + `${steps[ragged]?.length} numbers for ${n} labels; give one `
      + 'number for each label in every step');
  }
  if (pr.stepLabels.length !== steps.length) {
    out.push(`property "stepLabels": ${pr.stepLabels.length} titles for `
      + `${steps.length} steps; give one title for each step`);
  }
  const all = [...pr.labels, ...pr.stepLabels];
  if (new Set(all.map((l) => l.lang)).size > 1) {
    out.push('property "labels": mix no languages in one race');
  }
  if (pr.labels.some((l) => l.text.length > MAX_NAME)) {
    out.push(`property "labels": a name is at most ${MAX_NAME} letters `
      + 'so it fits its column');
  }
  return out;
}

export function problems(pr: Props, clip: number): string[] {
  let steps: number[][];
  try { steps = parseSteps(pr.values); } catch (e) {
    return [`property "values": ${(e as Error).message}`];
  }
  const out = shape(pr, steps);
  const flat = steps.flat();
  if (flat.some((v) => v < 0)) {
    out.push('property "values": a bar starts at zero and a negative '
      + 'value would hang below it');
  }
  if (pr.max !== undefined && pr.max < Math.max(...flat)) {
    out.push(`property "max": ${pr.max} is below the largest value; `
      + 'the bar would run past the race');
  }
  if (endOf(timing(pr), steps.length) >= clip) {
    out.push('property "stepFrames": the race reaches its last step at '
      + `frame ${endOf(timing(pr), steps.length)}, but the clip is `
      + `${clip}; it must come to rest before it is read`);
  }
  return out;
}

export const barRace = defineComponent<Props>({
  meta: {
    id: 'data-bar-race',
    family: 'data-race',
    purpose: 'A ranking that changes over steps: up to 12 rows grow and '
      + 'overtake one another on a single fixed scale, each row in its '
      + 'own slot (no two bars overlap), the step title above. Arabic '
      + 'reads right to left, bars growing from the right.',
    notFor: 'A scale that changes part-way; more than 12 rows or 12 '
      + 'steps; negative values; real figures presented as measured '
      + 'without a source.',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 119,
      props: { values: '10, 20, 30; 25, 22, 35; 40, 30, 38',
        labels: [{ text: 'Dubai Cafe', lang: 'en' },
          { text: 'Souk Foods', lang: 'en' },
          { text: 'Gulf Fit', lang: 'en' }],
        stepLabels: [{ text: 'Week 1', lang: 'en' },
          { text: 'Week 2', lang: 'en' }, { text: 'Week 3', lang: 'en' }],
        highlight: 0, unit: 'k' },
    },
  },
  props: [
    p.str('values', 'One line of numbers for each step, in the order of '
      + 'labels; numbers split by commas, steps by semicolons.'),
    p.texts('labels', 'One name for each row (2 to 12), same language.'),
    p.texts('stepLabels', 'One title for each step, such as a week.'),
    p.num('max', 'Top of the one scale; the largest value in the data '
      + 'when left out. Never below the data.',
    { optional: true, min: 0.0001, max: 1e9 }),
    p.int('highlight', 'Index of the row in the accent colour, from 0; '
      + '-1 colours them all.', { def: -1, min: -1, max: 11 }),
    p.int('decimals', 'Digits after the point.',
      { def: 0, min: 0, max: 2 }),
    p.str('unit', 'Text after each value, such as k or % (Latin).',
      { optional: true }),
    p.num('y', 'Vertical centre of the panel in the safe zone, 0 to 1.',
      { def: 0.5, min: 0, max: 1 }),
    p.color('panel', 'Panel colour.', { def: '#14202b' }),
    p.color('bar', 'Colour of rows that are not highlighted.',
      { def: '#8fa6b8' }),
    p.color('accent', 'Colour of the highlighted row.',
      { def: '#f2b84b' }),
    p.color('color', 'Text colour.', { def: '#ffffff' }),
    p.oneOf('digits', 'Western or Eastern Arabic-Indic numerals.',
      ['western', 'eastern'], 'western'),
    p.int('stepFrames', 'Frames from one step to the next.',
      { def: 12, min: 4, max: 90 }),
    p.int('delay', 'Frames before the first step moves.',
      { def: 8, min: 0, max: 90 }),
    p.int('exitFrames', 'Frames of fade at the clip end.',
      { def: 0, min: 0, max: 60 }),
  ],
  render,
  check: (pr, env) => problems(pr, env.clipFrames),
});
