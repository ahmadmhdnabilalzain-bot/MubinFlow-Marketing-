// What the client's page is told of their domain, read from the order
// file alone: nothing until the launch has asked their host about it.

/** `{ state, host, target, checkedAt }`, or null. */
export function launchView(order) {
  const { domain, live } = order.siteLaunch ?? {};
  if (!domain) return null;
  const up = live?.url === `https://${domain.host}`;
  const state = up ? 'live' : domain.seenAt ? 'seen' : 'waiting';
  return { state, host: domain.host, target: domain.target,
    checkedAt: domain.checkedAt };
}
