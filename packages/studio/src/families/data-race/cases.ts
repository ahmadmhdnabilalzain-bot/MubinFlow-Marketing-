// Rendered cases of the data-race family: English and Arabic.
import type { Case } from '../../family';

const EN = (text: string) => ({ text, lang: 'en' });
const AR = (text: string) => ({ text, lang: 'ar' });
const STEPS = '12, 30, 18, 25; 20, 33, 22, 24; 31, 35, 21, 26; '
  + '38, 34, 27, 25; 45, 36, 34, 27; 52, 38, 44, 29; 60, 41, 55, 30; '
  + '68, 45, 63, 33';
const WEEKS_EN = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5',
  'Week 6', 'Week 7', 'Week 8'].map(EN);
const WEEKS_AR = ['الأسبوع ١', 'الأسبوع ٢', 'الأسبوع ٣', 'الأسبوع ٤',
  'الأسبوع ٥', 'الأسبوع ٦', 'الأسبوع ٧', 'الأسبوع ٨'].map(AR);

export const CASES: Case[] = [
  { name: 'bar race en', component: 'data-bar-race', rest: 110,
    length: 120, start: true,
    props: { values: STEPS, highlight: 0, unit: 'k',
      labels: ['Marina Cafe', 'Souk Foods', 'Gulf Fit', 'Palm Bakery']
        .map(EN), stepLabels: WEEKS_EN } },
  { name: 'bar race ar', component: 'data-bar-race', rest: 110,
    length: 120, start: true,
    props: { values: STEPS, highlight: 0, unit: 'k', digits: 'eastern',
      labels: ['مقهى المرسى', 'أطعمة السوق', 'الخليج للياقة', 'مخبز النخلة']
        .map(AR), stepLabels: WEEKS_AR } },
];
