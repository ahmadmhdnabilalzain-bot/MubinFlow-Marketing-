// Rendered cases of the diagram family: a five-step booking flow in
// English and in Arabic (mirrored), and a single column.
import type { Case } from '../../family';

const EN = (text: string) => ({ text, lang: 'en' });
const AR = (text: string) => ({ text, lang: 'ar' });

const STEPS_EN = ['Customer enquires', 'Slot offered', 'Deposit paid',
  'Booking confirmed', 'Reminder sent'].map(EN);
const STEPS_AR = ['استفسار العميل', 'عرض الموعد', 'دفع العربون',
  'تأكيد الحجز', 'إرسال التذكير'].map(AR);

export const CASES: Case[] = [
  { name: 'flow diagram en', component: 'flow-diagram', rest: 110,
    length: 120, start: true,
    props: { steps: STEPS_EN, cols: 2, delay: 6, stepFrames: 16 } },
  { name: 'flow diagram ar', component: 'flow-diagram', rest: 110,
    length: 120, start: true,
    props: { steps: STEPS_AR, cols: 2, delay: 6, stepFrames: 16,
      digits: 'eastern' } },
  { name: 'flow diagram column', component: 'flow-diagram', rest: 110,
    length: 120, start: true,
    props: { steps: STEPS_EN, cols: 1, delay: 6, stepFrames: 16 } },
];
