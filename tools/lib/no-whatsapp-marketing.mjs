// The owner's rule on WhatsApp (LEDGER 4ho, 4hq): no WhatsApp
// marketing for now. The template sender stays unwired: named only in
// the vendor table (off unless switched on) and its ledger, and called
// by nothing. `files` maps path to text.

export const WHATSAPP_OK = ['packages/host-prod/src/vendors.ts',
  'packages/host-prod/src/ledger.ts'];
const NAMED = /marketing-connect-whatsapp|createWhatsAppConnector/;
const SENDS = /\bwhatsapp\??\.sendTemplate\b|\bsendTemplate\(/;

export function whatsappProblems(files) {
  return Object.entries(files)
    .filter(([f]) => !f.startsWith('packages/connect-whatsapp/'))
    .filter(([f, text]) => SENDS.test(text)
      || (NAMED.test(text) && !WHATSAPP_OK.includes(f)))
    .map(([f]) => `${f}: wires WhatsApp marketing (LEDGER 4ho)`);
}
