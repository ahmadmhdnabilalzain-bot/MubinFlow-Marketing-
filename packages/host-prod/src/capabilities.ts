// What each platform offers by content kind, kept for a client for as
// long as the platform is linked: written when it is linked, removed
// when it is unlinked. The rows are the connector's own, from the
// pages it was written from. The planning reads them, so a client
// that links only X plans for what X carries.
import type { MarketingConnector, MarketingStore } from
  "@payroll/marketing/marketing";

/** The connector, with capability rows following link and unlink. */
export function withCapabilities(inner: MarketingConnector,
  store: MarketingStore): MarketingConnector {
  const link: MarketingConnector["link"] = async (cap, client, input) => {
    const r = await inner.link(cap, client, input);
    if (r.ok) await write(inner, store, client, String(input.platform));
    return r;
  };
  const unlink: MarketingConnector["unlink"] = async (cap, client, p) => {
    const r = await inner.unlink(cap, client, p);
    if (r.ok) await remove(store, client, p);
    return r;
  };
  return { ...inner, link, unlink };
}

async function write(c: MarketingConnector, store: MarketingStore,
  client: string, platform: string) {
  const rows = await c.capabilities(client, platform as never);
  if (!rows.ok) return;
  for (const rec of rows.capabilities) {
    await store.create(client, "capability", rec);
  }
}

async function remove(store: MarketingStore, client: string,
  platform: string) {
  const l = await store.list(client, "capability",
    (r) => r.platform === platform);
  if (!l.ok) return;
  for (const r of l.records) {
    const c = r.record;
    const key = [c.platform, c.operation ?? "-", c.contentKind ?? "-",
      c.placement ?? "-"].join("/");
    await store.remove(client, "capability", key, r.version);
  }
}
