import { A } from './strings-a.js';
import { B } from './strings-b.js';

export const STR = {
  en: { ...A.en, ...B.en },
  ar: { ...A.ar, ...B.ar },
};
