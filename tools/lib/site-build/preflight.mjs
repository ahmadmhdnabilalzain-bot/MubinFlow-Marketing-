// What the paid whole-site build needs, read from the order before a
// model is called: the holds that stop it and the notes that do not.
// Pure: the caller gives the step, the allowance and the review hold.
import { approvedCopy } from './legal-changes.mjs';

const list = (v) => (Array.isArray(v) ? v : []);
const SETTINGS = ['SITE_APP_URL', 'SITE_FORM_INBOX'];
const DOCS = ['website-brief', 'website-copy'];

const holdsOf = ({ order, step, allowed, held, concept, env }) => [
  step !== 'website-build' && `the order stands at ${step}`,
  !allowed.ok && allowed.reason,
  held && 'the review is held (org/gen-loop.json): drafts would be paid '
    + 'for and kept, and no site filed',
  ...DOCS.filter((d) => !list(order.signed).includes(d))
    .map((d) => `${d} is not signed`),
  !concept && 'no picked website concept',
  ...SETTINGS.filter((n) => !env[n]).map((n) => `${n} is not set`),
].filter(Boolean);

const notesOf = ({ order, origin }) => [
  !origin && 'no web address: no canonical links, sitemap or hreflang',
  !list(order.socialLinks).length && 'no socialLinks: the footer links '
    + 'no account',
  !approvedCopy(order) && 'website-copy not approved: legal texts are '
    + 'built as filed',
].filter(Boolean);

/** { holds, notes }; the build starts only when holds is empty. */
export const preflight = (given) => ({ holds: holdsOf(given),
  notes: notesOf(given) });
