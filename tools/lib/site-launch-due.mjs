// Which launch step an order's built site is due for (W-GO-LIVE). Only
// where the host has a staging account set; without it an order goes on
// as before. Read from the order file alone.
import { approvalStands, buildRecordOf } from './build-folder.mjs';
import { matchDue } from './build-match.mjs';

export const STAGING = 'site-staging';
export const LIVE = 'site-live';
export const BACK = 'site-rollback';
export const LAUNCH_STEPS = [STAGING, LIVE, BACK];
/** The key of the launch's doors among the makers. */
export const LAUNCH = 'site-launch';

export const launchOn = (env = process.env) =>
  Boolean(env.MARKETING_SITE_STAGING_ACCOUNT_ID);

export const unsettled = (order) => Boolean(
  order.siteLaunch?.switch?.pending || order.siteLaunch?.switch?.unproved
  || order.siteLaunch?.release?.pending || pagesUp(order));
/** Cloudflare: a release was being switched in and nothing has read it. */
export const pagesUp = (order) => Boolean(
  order.siteLaunch?.asked && order.siteLaunch?.pages);

/** Our own site's order with the owner's yes, which is its approval;
 * undefined for every client's order: we never put theirs live. */
export const ownLaunch = (order) => order?.ownSite === true
  && order.orderId === 'mubinflow-ae-site' && order.approved?.at
  ? { order: order.orderId, ownerYes: order.approved.at } : undefined;

export function launchDue(order, orderFile, env = process.env) {
  if (!launchOn(env) || !order.signed?.includes('website-build')) return null;
  if (order.siteLaunch?.rollbackAsked) return BACK;
  // a switch stopped part way is settled whatever else has changed since
  if (unsettled(order)) return LIVE;
  const build = buildRecordOf(order);
  if (!build || (!approvalStands(order) && matchDue(order, orderFile))) {
    return null;
  }
  const at = order.siteLaunch ?? {};
  if (at.staging?.stamp !== build.stamp) return STAGING;
  // the host the client gave access to; without one, their Cloudflare
  const chosen = order.hostAccess?.hostType;
  const due = Boolean(ownLaunch(order))
    && order.approved?.stamp === build.stamp
    && (order.hosting?.host === 'cloudflare'
      || Boolean(order.hosting && chosen && chosen !== 'cloudflare'))
    && at.live?.stamp !== build.stamp && at.rolledBack !== build.stamp;
  return due ? LIVE : null;
}

/** The run's number: the clock keeps a done step done, so each build,
 * and each request to go back, is a step of its own. */
export const launchRound = (order) => order.siteLaunch?.rollbackAsked
  ?? buildRecordOf(order)?.n;
