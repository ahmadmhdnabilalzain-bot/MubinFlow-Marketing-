// Registry of every screen and its strings.
import signin from './screen-signin.js';
import home from './screen-home.js';
import chat, { strings as chatS } from './screen-chat.js';
import concepts, { strings as conS } from './screen-concepts.js';
import payment, { strings as payS } from './screen-payment.js';
import progress, { strings as proS } from './screen-progress.js';
import approvals, { strings as aprS } from './screen-approvals.js';
import delivery, { strings as delS } from './screen-delivery.js';
import support, { strings as supS } from './screen-support.js';
export const screens = { signin, home, chat, concepts, payment,
  progress, approvals, delivery, support };
export const strings = { en: { ...chatS.en, ...conS.en, ...payS.en, ...proS.en,
  ...aprS.en,
  ...delS.en, ...supS.en },
  ar: { ...chatS.ar, ...conS.ar, ...payS.ar, ...proS.ar,
  ...aprS.ar,
  ...delS.ar, ...supS.ar } };
