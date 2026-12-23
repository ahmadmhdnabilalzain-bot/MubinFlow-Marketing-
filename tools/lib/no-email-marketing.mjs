// The owner's rule on email (LEDGER 4uf): no email marketing service, no
// campaign or bulk mail for anyone. The only mail sent is an order's own
// service mail to the person who placed it. Each check reads text and
// returns its problems, so a planted fault can be given to it.
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url)
  .pathname), '../..');

/** Where the campaign sender (packages/connect-email) may be named: the
 * vendor table (off without its key), its ledger type, and the tool
 * host's message door; no order kind, runner step, queue or app file. */
export const CONNECT_OK = [
  'packages/host-prod/src/vendors.ts',
  'packages/host-prod/src/ledger.ts',
  'packages/host-prod/src/messages-part.ts',
  // a type-only door: an enquiry note to the client's own mailbox, one
  // message each, wired to no order kind or runner step
  'packages/site-forms/src/inbox.ts',
];
const CONNECT = new RegExp('marketing-connect-email|createEmailConnector'
  + '|vendors\\.email\\b');
/** Ids that name a campaign, a newsletter or a bulk send. */
const BULK_ID = new RegExp('["\'`][\\w/-]*(email-campaign|campaign-email'
  + '|newsletter|bulk-?mail|broadcast|mailing-list)[\\w/-]*["\'`]', 'i');
const RECIPIENTS = /\b(cc|bcc|recipients|audience|mailingList)\b|\bto\s*:\s*\[/;

const read = (root, f) => {
  try { return fs.readFileSync(path.join(root, f), 'utf8'); } catch {
    return null; }
};
const walk = (root, dir, out = []) => {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) return out;
  for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) {
      if (e.name !== 'node_modules') walk(root, rel, out);
    } else if (/\.(ts|tsx|mjs)$/.test(e.name)) out.push(rel);
  }
  return out;
};

/** The source files that run in production: packages and the app. */
export function sourceFiles(root = ROOT) {
  const out = [];
  for (const p of fs.readdirSync(path.join(root, 'packages'))) {
    if (p !== 'connect-email') walk(root, `packages/${p}/src`, out);
  }
  return walk(root, 'apps/web/src', out);
}

/** The service list: email-and-messaging stays unavailable and no
 * available service offers a campaign artefact. */
export function servicesProblems(services) {
  const out = [];
  const all = services.services ?? [];
  const em = all.find((s) => s.id === 'email-and-messaging');
  if (!em) out.push('services.json has no email-and-messaging row');
  else if (em.available !== false) {
    out.push('email-and-messaging is available: it must stay off (4uf)');
  }
  for (const s of all) {
    if (s.available && (s.artifacts ?? []).some((a) =>
      /email-campaign|lifecycle-map|newsletter/.test(a))) {
      out.push(`${s.id} is available and offers an email artefact`);
    }
  }
  return out;
}

/** `files` maps path to text. The campaign sender is named nowhere but
 * where it is allowed, and no step or kind is a campaign or a bulk send. */
export function wiringProblems(files) {
  const out = [];
  for (const [f, text] of Object.entries(files)) {
    if (CONNECT.test(text) && !CONNECT_OK.includes(f)) {
      out.push(`${f}: wires the campaign sender (connect-email)`);
    }
    if (/runner-steps|queue\.ts|worker-service\/src|order-machines/
      .test(f) && BULK_ID.test(text)) {
      out.push(`${f}: names a campaign, newsletter or bulk step or kind`);
    }
  }
  return out;
}

/** The sender takes one address from the row it sends; the row is
 * written only by the outbox channel from the order's own contact. */
export function outboxProblems(files) {
  const out = [];
  const mail = files['packages/host-prod/src/runner-mail.ts'] ?? '';
  const port = files['packages/host-prod/src/mail-transport.ts'] ?? '';
  const send = files['packages/marketing/src/marketing/services/'
    + 'client-send.ts'] ?? '';
  const steps = files['packages/host-prod/src/runner-steps.ts'] ?? '';
  if (!/to: row\.to\b/.test(mail)) {
    out.push('runner-mail.ts does not send to the row\'s own address');
  }
  if (RECIPIENTS.test(mail) || RECIPIENTS.test(port)) {
    out.push('the mail sender or its port holds a list of recipients');
  }
  if (!/\bto: string;/.test(port)) {
    out.push('a mail message names one address (to: string)');
  }
  if (!/const addr = m\.to \?\? to;/.test(send)
    || !/const to = await emailOf\(client\);/.test(send)) {
    out.push('client-send.ts: a message goes to the address it names or '
      + 'to the client\'s own, nobody else');
  }
  if (!/"signup-account", client/.test(steps)) {
    out.push('runner-steps.ts: the client\'s own address is not read '
      + 'from its sign-up account');
  }
  const form = files['packages/host-prod/src/form-receiver.ts'] ?? '';
  const site = files['packages/host-prod/src/deliver-due.ts'] ?? '';
  if (!/to: note\.to, subject: note\.subject, reason: "enquiry"/.test(form)
    || !/inbox: \{ to: email \}/.test(form)
    || !/"signup-account"/.test(site)) {
    out.push('form-receiver.ts: a website enquiry goes to the client\'s '
      + 'own address on file, nobody else');
  }
  for (const [f, text] of Object.entries(files)) {
    if (/['"]outbox['"]/.test(text) && !/\/runner-(outbox|mail)\.ts$/
      .test(f) && /host_kv/.test(text)) {
      out.push(`${f}: reads or writes the outbox beside its two owners`);
    }
  }
  return out;
}

/** The files these checks read, by path. */
export function loadFiles(root = ROOT) {
  const files = {};
  const extra = ['packages/host-prod/src/runner-mail.ts',
    'packages/host-prod/src/mail-transport.ts',
    'packages/marketing/src/marketing/services/client-send.ts'];
  for (const f of [...sourceFiles(root), ...extra]) {
    const t = read(root, f);
    if (t !== null) files[f] = t;
  }
  return files;
}
