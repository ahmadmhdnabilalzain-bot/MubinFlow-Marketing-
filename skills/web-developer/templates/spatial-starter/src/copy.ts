// Replace every string per brief before shipping. Keep lines short: each
// line is one masked row of the split-line reveal. Describe the real
// subject in stillAlt.
import type { Locale } from './types';

interface StopCopy {
  kicker: string;
  lines: string[];
  /** Index of the line that fits the full width (-1 for none). */
  fit: number;
}

export interface Copy {
  stillAlt: string;
  skip: string;
  brand: string;
  nav: string[];
  stops: StopCopy[];
  cta: string;
}

export const COPY: Record<Locale, Copy> = {
  en: {
    stillAlt: 'Describe the composed still: subject, light, setting.',
    skip: 'Skip to content',
    brand: 'Brand',
    nav: ['Link one', 'Link two'],
    stops: [
      { kicker: '01', lines: ['Headline', 'one.'], fit: -1 },
      { kicker: '02', lines: ['Headline', 'two.'], fit: -1 },
      { kicker: '03', lines: ['Headline', 'three.'], fit: 1 },
    ],
    cta: 'Action label',
  },
  ar: {
    stillAlt: 'صف الصورة الثابتة: الموضوع والضوء والمكان.',
    skip: 'انتقل إلى المحتوى',
    brand: 'العلامة',
    nav: ['رابط أول', 'رابط ثان'],
    stops: [
      { kicker: '01', lines: ['العنوان', 'الأول.'], fit: -1 },
      { kicker: '02', lines: ['العنوان', 'الثاني.'], fit: -1 },
      { kicker: '03', lines: ['العنوان', 'الثالث.'], fit: 1 },
    ],
    cta: 'نص الإجراء',
  },
};
