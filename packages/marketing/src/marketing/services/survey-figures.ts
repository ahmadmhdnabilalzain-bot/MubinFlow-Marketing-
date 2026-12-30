// The figures of a linked profile, where a source can read now: the
// account and its posts of the last 90 days, kept as readings through
// the public figures port, as `public_read` keeps them.
import {
  MarketingPublicAccount, MarketingPublicPost, type MarketingPlatform,
} from "@payroll/contract";
import { marketingPriceStale } from "./price-stale";
import { marketingKeepAll } from "./survey-keep";
import type { SurveyPorts } from "./survey";

const DAY = 864e5;

/** Reads and keeps the figures of one account; nothing if no source
 * can read it now or the source's answer does not fit its shape. */
export async function marketingSurveyFigures(ports: SurveyPorts,
  client: string, platform: MarketingPlatform, handle: string, at: string) {
  if (!(await ports.publicFigures.can(client, platform))) return false;
  const a = await ports.publicFigures.account(client, { platform, handle });
  if (!a.ok) {
    await marketingPriceStale(ports, client, platform, a.message);
  }
  const acc = a.ok ? MarketingPublicAccount.safeParse(a.account) : null;
  if (acc?.success !== true) return false;
  await marketingKeepAll(ports.store, client, "public-account", [{
    record: acc.data, key: `${platform}/${handle}/${at.slice(0, 10)}` }]);
  const since = new Date(Date.parse(at) - 90 * DAY).toISOString()
    .slice(0, 10);
  const p = await ports.publicFigures.posts(client, { platform, handle,
    since, max: 50 });
  const posts = (p.ok ? p.posts : []).flatMap((x) => {
    const r = MarketingPublicPost.safeParse(x);
    return r.success && r.data.handle === handle ? [r.data] : [];
  });
  await marketingKeepAll(ports.store, client, "public-post", posts.map(
    (x) => ({ record: x, key: `${platform}/${handle}/${x.id}/`
      + at.slice(0, 10) })));
  return true;
}
