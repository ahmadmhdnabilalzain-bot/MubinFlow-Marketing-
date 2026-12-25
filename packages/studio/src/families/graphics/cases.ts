// Rendered cases of the graphics family, one per kind, language and
// variant, each in its own window of one composition.
import type { Case } from '../../family';

const EN = (text: string) => ({ text, lang: 'en' });
const AR = (text: string) => ({ text, lang: 'ar' });
const WEEKS_EN = ['Week 1', 'Week 2', 'Week 3', 'Week 4'].map(EN);
const WEEKS_AR = ['الأسبوع ١', 'الأسبوع ٢', 'الأسبوع ٣', 'الأسبوع ٤']
  .map(AR);

export const CASES: Case[] = [
  { name: 'stroke underline en', component: 'gfx-stroke', rest: 50,
    length: 90, noInk: true,
    props: { shape: 'underline', y: 0.5, copies: 3, duration: 24 } },
  { name: 'stroke underline ar', component: 'gfx-stroke', rest: 50,
    length: 90, noInk: true,
    props: { shape: 'underline', y: 0.5, direction: 'rtl', copies: 3 } },
  { name: 'chart rows en', component: 'gfx-chart', rest: 45,
    length: 90, start: true,
    props: { type: 'bar', layout: 'rows', values: '42, 58, 75, 91',
      labels: WEEKS_EN, highlight: 3, unit: '%' } },
  { name: 'chart rows ar', component: 'gfx-chart', rest: 45, length: 90,
    start: true,
    props: { type: 'bar', layout: 'rows', values: '42, 58, 75, 91',
      labels: WEEKS_AR, highlight: 3, unit: '%', digits: 'eastern' } },
  { name: 'chart columns ar', component: 'gfx-chart', rest: 45,
    length: 90, start: true,
    props: { type: 'bar', layout: 'columns', values: '42, 58, 75, 91',
      labels: WEEKS_AR, highlight: 3, unit: '%', digits: 'eastern' } },
  { name: 'chart donut en', component: 'gfx-chart', rest: 50,
    length: 90, start: true,
    props: { type: 'donut', values: '46, 28, 16, 10', highlight: 0,
      labels: ['Direct', 'Search', 'Social', 'Other'].map(EN) } },
  { name: 'callout circle en', component: 'gfx-callout', rest: 40,
    length: 90, start: true,
    props: { kind: 'circle', x: 0.3, y: 0.42, w: 0.4, h: 0.12,
      roughness: 1, label: EN('Fresh daily'), labelSide: 'below' } },
  { name: 'callout underline ar', component: 'gfx-callout', rest: 40,
    length: 90, start: true,
    props: { kind: 'underline', x: 0.2, y: 0.42, w: 0.6, h: 0.05,
      label: AR('طازج كل يوم'), labelSide: 'above' } },
  { name: 'badge circle en', component: 'gfx-badge', rest: 40, length: 90,
    props: { shape: 'circle', figure: EN('30%'), caption: EN('OFF'),
      x: 0.5, y: 0.4, size: 360, rotation: -8 } },
  { name: 'badge circle ar', component: 'gfx-badge', rest: 40, length: 90,
    start: true,
    props: { shape: 'circle', figure: AR('٤٥٠ درهم'), caption: AR('لليلة'),
      x: 0.5, y: 0.4, size: 360, rotation: 4, fill: '#14202b' } },
  { name: 'counter roll en', component: 'gfx-counter', rest: 45,
    length: 90, props: { from: 0, to: 12480, delay: 6, duration: 36,
      label: EN('guests hosted this year') } },
  { name: 'counter roll ar', component: 'gfx-counter', rest: 45,
    length: 90, props: { from: 0, to: 12480, delay: 6, duration: 36,
      digits: 'eastern', label: AR('ضيف استضفناهم هذا العام') } },
  { name: 'chart line en', component: 'gfx-chart', rest: 50, length: 90,
    start: true,
    props: { type: 'line', values: '12, 28, 25, 47, 62, 80', unit: 'k',
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map(EN) } },
];
