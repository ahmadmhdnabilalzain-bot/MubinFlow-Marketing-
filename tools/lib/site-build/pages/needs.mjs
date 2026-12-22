// What a built site still lacks before it may go live. Preview works
// without it; the list travels with the build and going live refuses
// (packages/site-deploy, golive.ts). Nothing is made up to fill a gap.
import { CLIENT_APP } from '../../site-cta.mjs';
import { kindOf } from './kind.mjs';

export const NEEDS_FILE = 'golive-needs.json';
/** Where an app's button points until its address is given. */
export const APP_PENDING = '#client-app-pending';
/** What the local quality check stands in for on a preview build: the
 * server's click count and the button still waiting for its address.
 * Going live refuses while anything is missing. */
export const QA_STANDINS = { posts: ['/api/count'],
  pending: [APP_PENDING] };

export function needsOf(order, ctx) {
  const calls = ctx.pages.flatMap((p) => p.copy.callsToAction ?? []);
  const app = calls.some((c) => c.destination === CLIENT_APP)
    && !order.clientAppUrl;
  const inbox = ctx.pages.some((p) => kindOf(p, ctx) === 'contact')
    && !order.formInbox;
  return [...(app ? ['the address of the client app (order.clientAppUrl)']
    : []), ...(inbox ? ['the inbox of the contact form (order.formInbox)']
    : [])];
}
