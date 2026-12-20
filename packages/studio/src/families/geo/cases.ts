// Rendered cases of the geo family: the Dubai to Abu Dhabi route and
// the globe with three arcs, each in English and in Arabic.
import type { Case } from '../../family';

const ARCS = 'dubai>abu-dhabi, dubai>ras-al-khaimah, dubai>fujairah';

export const CASES: Case[] = [
  { name: 'route Dubai to Abu Dhabi', component: 'geo-route',
    rest: 85, length: 90,
    props: { from: 'dubai', to: 'abu-dhabi', lang: 'en', duration: 60 } },
  { name: 'route Dubai to Abu Dhabi in Arabic', component: 'geo-route',
    rest: 85, length: 90,
    props: { from: 'dubai', to: 'abu-dhabi', lang: 'ar', duration: 60 } },
  { name: 'globe with three arcs', component: 'geo-globe',
    rest: 85, length: 90, props: { arcs: ARCS, lang: 'en' } },
  { name: 'globe with three arcs in Arabic', component: 'geo-globe',
    rest: 85, length: 90, props: { arcs: ARCS, lang: 'ar' } },
];
