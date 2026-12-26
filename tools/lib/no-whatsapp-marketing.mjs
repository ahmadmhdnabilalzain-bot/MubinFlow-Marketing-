// The owner's rule on WhatsApp (LEDGER 4ho, 4hq): no WhatsApp
// marketing for now. No template sender exists: no file may name one or
// send a template. `files` maps path to text.

const NAMED = /marketing-connect-whatsapp|createWhatsAppConnector/;
const SENDS = /\bwhatsapp\??\.sendTemplate\b|\bsendTemplate\(/;

export function whatsappProblems(files) {
  return Object.entries(files)
    .filter(([, text]) => SENDS.test(text) || NAMED.test(text))
    .map(([f]) => `${f}: wires WhatsApp marketing (LEDGER 4ho)`);
}
