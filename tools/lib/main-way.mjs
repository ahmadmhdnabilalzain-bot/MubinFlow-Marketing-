// The way the client's main action goes (website intake `action`): the
// WhatsApp number, the phone for calls, or the site's form. Only a way
// the client gave: the chat asks for a missing one before payment.
const ASKS = [['whatsapp', /whats\s*app|واتس/i],
  ['phone', /\b(call|phone|ring)\b|اتصل|اتصال|مكالم/i]];

/** The way the action's words name first; the form when they name none. */
export function actionKind(words) {
  const at = ASKS.map(([kind, re]) => [kind, String(words ?? '').search(re)])
    .filter(([, i]) => i >= 0).sort((a, b) => a[1] - b[1]);
  return at[0]?.[0] ?? 'form';
}

const NUMBER = { whatsapp: 'enquiryWhatsapp', phone: 'callPhone' };
const plus = (n) => (String(n).startsWith('971') ? `+${n}` : String(n));

/** The action's kind and, for a number, the link that carries it: null
 * when the client gave none. */
export function mainWay(f) {
  const kind = actionKind(f.action);
  const n = f[NUMBER[kind]];
  if (!n) return { kind: 'form', to: null };
  return { kind, to: kind === 'whatsapp' ? `https://wa.me/${n}`
    : `tel:${plus(n)}` };
}

/** The client's words and where they lead, for a page row. */
export function wayWords(f) {
  const said = String(f.action ?? '').trim();
  const { kind } = mainWay(f);
  return `${said} (${kind === 'form' ? 'the site\'s form'
    : `${kind === 'whatsapp' ? 'WhatsApp' : 'phone'} ${
      plus(f[NUMBER[kind]])}`})`;
}

/** What the writer is told of a plain page's button. */
export const wayRule = (f) => {
  const { kind } = mainWay(f);
  const does = { whatsapp: 'opens WhatsApp', phone: 'calls the business',
    form: 'opens the enquiry form' }[kind];
  return f.action ? `\n\`ctaLabel\` is the button for the client's action `
    + `"${f.action}": it ${does}.` : '';
};

const HOME = /^((en|ar)\/)?index\.html$/;

/** The home pages whose links do not carry the action's way. */
export function wayFaults(pages, f) {
  const { to } = mainWay(f);
  if (!to) return [];
  return pages.filter((p) => HOME.test(p.page)
    && !p.ways.some((w) => w.href === to))
    .map((p) => ({ page: p.page, owner: 'web-developer',
      problem: 'The main action does not lead where the client asked',
      evidence: `No link to ${to} for "${f.action}"`,
      recommendation: `Make the main button link to ${to}.` }));
}
