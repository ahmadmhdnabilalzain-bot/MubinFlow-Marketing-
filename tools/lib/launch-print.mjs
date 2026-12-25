// What the client is shown for approval, as it stands on disk: the built
// files, the form's server settings and the inbox the form mails to. The
// job page, the click and the launch all read it here.
import fs from 'node:fs';
import path from 'node:path';
import { buildRecordOf, builtSite } from './build-folder.mjs';
import { enquiryWaysOf } from './enquiry-ways.mjs';
import { fingerprintOf, inboxPrint }
  from '../../packages/site-deploy/src/fingerprint.mjs';

/** The order's own inbox, else the address the client named for
 * enquiries, else the host's setting; null: none yet. */
export const inboxOf = (order, env = process.env) =>
  order.hosting?.inbox || enquiryWaysOf(order).email
  || env.SITE_FORM_INBOX || null;

/** { fingerprint, inbox } of the order's newest build, both hashes; null
 * when it has no build on disk. */
export function launchPrint(order, orderFile, env = process.env) {
  const rec = buildRecordOf(order)?.rec;
  const dir = rec && path.resolve(path.dirname(orderFile), rec.buildDir);
  if (!dir || !fs.existsSync(dir)) return null;
  const { files, config } = builtSite(dir);
  const inbox = config === null ? null : inboxOf(order, env);
  return { fingerprint: fingerprintOf(files, config, inbox),
    inbox: inboxPrint(inbox) };
}
