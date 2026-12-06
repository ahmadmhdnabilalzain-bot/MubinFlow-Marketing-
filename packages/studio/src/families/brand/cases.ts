// Rendered cases of this family: one per component, language and
// variant, each in its own time window of one composition.
import type { Case } from '../../family';

const EN = (text: string) => ({ text, lang: 'en' });
const AR = (text: string) => ({ text, lang: 'ar' });

export const CASES: Case[] = [
  { name: 'lower third en', component: 'lower-third', rest: 50, length: 90,
    start: true,
    props: { name: EN('Sara Haddad'), role: EN('Head roaster'),
      y: 0.9 } },
  { name: 'lower third ar', component: 'lower-third', rest: 50, length: 90,
    start: true,
    props: { name: AR('سارة الحداد'), role: AR('رئيسة التحميص'),
      y: 0.9 } },
  { name: 'end card en', component: 'end-card', rest: 40, length: 120,
    props: { mark: [EN('Oakfield')], action: [EN('Book your visit')],
      address: EN('oakfield.example'), terms: [EN('Terms apply.')] } },
  { name: 'end card bilingual', component: 'end-card', rest: 40,
    length: 120, props: { mark: [EN('Oakfield')],
      action: [EN('Book your visit'), AR('احجز زيارتك')],
      address: EN('oakfield.example'), terms: [EN('Terms apply.'),
        AR('تطبق الشروط.')] } },
];
