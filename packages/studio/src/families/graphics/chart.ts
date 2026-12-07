import { defineComponent } from '../../component';
import type { Ctx, StudioNode } from '../../node';
import { p, type TextValue } from '../../props';
import { exitFade } from '../../textkit';
import { columns, columnsHeight, rows, rowsHeight } from './chartbar';
import { donut, donutHeight } from './chartdonut';
import { lineHeight, lines } from './chartline';
import {
  endOf, enterOf, panelNode, panelTop, parseValues, type Look, type Timing,
} from './chartkit';

interface Props {
  type: 'bar' | 'line' | 'donut';
  layout: 'rows' | 'columns';
  values: string;
  labels: TextValue[];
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
  stagger: number;
  grow: number;
  labelFrames: number;
  exitFrames: number;
}

const timing = (pr: Props): Timing => ({ stagger: pr.stagger,
  grow: pr.grow, labelFrames: pr.labelFrames });

const look = (pr: Props): Look => ({ panel: pr.panel, bar: pr.bar,
  accent: pr.accent, text: pr.color, digits: pr.digits });

/** The axis top: given, else the largest value. Bars start at zero. */
export const axisMax = (pr: Props, values: number[]): number =>
  pr.max ?? Math.max(...values);

function height(pr: Props, n: number): number {
  if (pr.type === 'donut') return donutHeight(n);
  if (pr.type === 'line') return lineHeight;
  return pr.layout === 'columns' ? columnsHeight : rowsHeight(n);
}

function marks(pr: Props, ctx: Ctx, values: number[]): StudioNode[] {
  const d = { values, labels: pr.labels };
  const rtl = pr.labels[0]?.lang === 'ar';
  const o = { look: look(pr), t: timing(pr), max: axisMax(pr, values),
    highlight: pr.highlight, decimals: pr.decimals, unit: pr.unit ?? '', rtl };
  if (pr.type === 'donut') return donut(ctx, d, o);
  if (pr.type === 'line') return lines(ctx, d, o);
  return pr.layout === 'columns' ? columns(ctx, d, o) : rows(ctx, d, o);
}

function render(pr: Props, ctx: Ctx): StudioNode[] {
  const values = parseValues(pr.values);
  const h = height(pr, values.length);
  return [panelNode(ctx, panelTop(ctx, pr.y, h), h, look(pr),
    marks(pr, ctx, values), enterOf(ctx), exitFade(ctx, pr.exitFrames))];
}

export function problems(pr: Props, clip: number): string[] {
  let values: number[];
  try { values = parseValues(pr.values); } catch (e) {
    return [`property "values": ${(e as Error).message}`];
  }
  const out: string[] = [];
  const n = values.length;
  const cap = pr.type === 'donut' ? 5 : 6;
  if (n < 2 || n > cap) {
    out.push(`property "values": a ${pr.type} chart takes 2 to ${cap} `
      + `values, not ${n}`);
  }
  if (pr.labels.length !== n) {
    out.push(`property "labels": ${pr.labels.length} labels for ${n} `
      + 'values; give one label for each');
  }
  if (new Set(pr.labels.map((l) => l.lang)).size > 1) {
    out.push('property "labels": mix no languages in one chart');
  }
  if (values.some((v) => v < 0)) {
    out.push('property "values": a bar starts at zero and a negative '
      + 'value would hang below it; split the chart');
  }
  if (pr.max !== undefined && pr.max < Math.max(...values)) {
    out.push(`property "max": ${pr.max} is below the largest value; the `
      + 'bar would run past the chart');
  }
  const end = endOf(timing(pr), Math.max(1, n));
  if (end >= clip) {
    out.push(`property "grow": the last label is in at frame ${end}, but `
      + `the clip is ${clip}; the chart must be at rest before it is read`);
  }
  return out;
}

export const chart = defineComponent<Props>({
  meta: {
    id: 'gfx-chart',
    family: 'graphics',
    purpose: 'Bars, a line or a donut that build mark by mark on a solid '
      + 'designed panel: zero baseline, one scale, no overshoot, the '
      + 'value of each mark in after it settles. Arabic reads right to '
      + 'left; portrait gets rows, not squeezed columns.',
    notFor: 'A truncated axis; more than 6 bars or 5 donut slices; '
      + 'a comparison that changes scale part-way; negative values.',
    languages: ['en', 'ar'],
    example: {
      from: 0, to: 89,
      props: { type: 'bar', layout: 'rows', values: '42, 58, 75, 91',
        labels: [{ text: 'Week 1', lang: 'en' },
          { text: 'Week 2', lang: 'en' }, { text: 'Week 3', lang: 'en' },
          { text: 'Week 4', lang: 'en' }], highlight: 3, unit: '%' },
    },
  },
  props: [
    p.oneOf('type', 'bar, line or donut.', ['bar', 'line', 'donut'],
      'bar'),
    p.oneOf('layout', 'Bars: rows (portrait) or columns.',
      ['rows', 'columns'], 'rows'),
    p.str('values', 'Numbers separated by commas, one per label.'),
    p.texts('labels', 'One label per value, in the order shown.'),
    p.num('max', 'Top of the bar scale; the largest value when left '
      + 'out. Never below the data.', { optional: true, min: 0.0001,
      max: 1e9 }),
    p.int('highlight', 'Index of the mark in the accent colour, from 0; '
      + '-1 colours them all.', { def: -1, min: -1, max: 5 }),
    p.int('decimals', 'Digits after the point.',
      { def: 0, min: 0, max: 2 }),
    p.str('unit', 'Text after each value, such as % (Latin).',
      { optional: true }),
    p.num('y', 'Vertical centre of the panel in the safe zone, 0 to 1.',
      { def: 0.5, min: 0, max: 1 }),
    p.color('panel', 'Panel colour.', { def: '#14202b' }),
    p.color('bar', 'Colour of marks that are not highlighted.',
      { def: '#8fa6b8' }),
    p.color('accent', 'Colour of the highlighted mark.',
      { def: '#f2b84b' }),
    p.color('color', 'Text colour.', { def: '#ffffff' }),
    p.oneOf('digits', 'Western or Eastern Arabic-Indic numerals.',
      ['western', 'eastern'], 'western'),
    p.int('stagger', 'Frames between marks (2 to 4).',
      { def: 3, min: 0, max: 12 }),
    p.int('grow', 'Frames one mark takes to grow (12 to 18).',
      { def: 15, min: 6, max: 60 }),
    p.int('labelFrames', 'Frames a value takes to come in after its '
      + 'mark settles.', { def: 6, min: 1, max: 30 }),
    p.int('exitFrames', 'Frames of fade at the clip end.',
      { def: 0, min: 0, max: 60 }),
  ],
  render,
  check: (pr, env) => problems(pr, env.clipFrames),
});
