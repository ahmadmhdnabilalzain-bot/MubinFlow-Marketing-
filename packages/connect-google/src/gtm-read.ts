// Tag Manager API v2, read only: accounts, containers, workspaces,
// tags, triggers and versions, from https://developers.google.com/
// tag-platform/tag-manager/api/reference/rest/v2/accounts.containers.
// workspaces.tags/list (read 2026-12-10): GET tagmanager.googleapis.
// com/tagmanager/v2/{parent}/tags, parent accounts/{a}/containers/{c}/
// workspaces/{w}, pageToken to continue, scope tagmanager.readonly.
// The other lists follow the same shape and are read the same way.
// Nothing here creates, changes, publishes or deletes.
import { marketingOk } from "@payroll/marketing/marketing";
import type { MarketingNotRead as NotRead } from "@payroll/contract";
import { clean } from "./clean";
import { createReader, type OauthOptions, type Reader } from
  "./gsc-auth";
import { HOSTS } from "./gsc-limits";
import { at, bad } from "./gsc-site";

const ID = /^\d{1,15}$/;
const ids = (...v: unknown[]) => v.every((x) => ID.test(String(x)));
const s = (v: unknown, n = 200) => clean(v, n);

type Par = { key: string; value: string };
const pars = (v: unknown): Par[] => (Array.isArray(v) ? v : [])
  .slice(0, 30).map((p: any) => ({ key: s(p?.key, 60),
    value: s(p?.value, 300) })).filter((p) => p.key);
const list = (v: unknown, n = 100) => (Array.isArray(v) ? v : [])
  .slice(0, n).map((x) => s(x, 40)).filter(Boolean);

export const toTag = (t: any) => ({ id: s(t?.tagId, 20),
  name: s(t?.name), type: s(t?.type, 40), paused: t?.paused === true,
  firingTriggerIds: list(t?.firingTriggerId),
  blockingTriggerIds: list(t?.blockingTriggerId),
  firingOption: s(t?.tagFiringOption, 40), parameters: pars(t?.parameter),
});

const conds = (v: unknown) => (Array.isArray(v) ? v : []).slice(0, 20)
  .map((c: any) => ({ type: s(c?.type, 40), parameters: pars(c?.parameter) }));

export const toTrigger = (t: any) => ({ id: s(t?.triggerId, 20),
  name: s(t?.name), type: s(t?.type, 40), filters: conds(t?.filter),
  eventFilters: conds(t?.customEventFilter),
  autoEventFilters: conds(t?.autoEventFilter) });

export type GtmPath = { account: string; container?: string;
  workspace?: string };

/** Pages of a list, a call each, until the service stops. */
async function all(reader: Reader, url: string, key: string,
  pages: number) {
  const op = reader.begin();
  const out: any[] = [];
  let tok = "";
  for (let i = 0; i < pages; i++) {
    const r = await op.get({ service: "gtm", key: "gtm" }, url
      + (tok ? `?pageToken=${encodeURIComponent(tok)}` : ""));
    if (!r.ok) return r;
    out.push(...(Array.isArray(r.json[key]) ? r.json[key] : []));
    tok = typeof r.json.nextPageToken === "string"
      ? r.json.nextPageToken : "";
    if (!tok) return marketingOk({ items: out, more: false });
  }
  return marketingOk({ items: out, more: true });
}

const MORE: NotRead = { what: "later pages", why: "the list had more "
  + "pages than were asked for" };

export function gtmRead(o: OauthOptions) {
  const reader = createReader(o);
  const base = (p: GtmPath) => `${HOSTS.gtm}/accounts/${p.account}`
    + (p.container ? `/containers/${p.container}` : "");
  const wk = (p: GtmPath) => `${base(p)}/workspaces/${p.workspace}`;
  const run = async (check: unknown[], url: string, key: string,
    map: (x: any) => object, pages = 5) => {
    if (!ids(...check)) return bad("an account, container or "
      + "workspace number is digits only");
    const r = await all(reader, url, key, Math.min(Math.max(pages, 1),
      10));
    if (!r.ok) return r;
    return marketingOk({ items: r.items.slice(0, 2000).map(map),
      readAt: at(o.now()), source: "tag-manager" as const,
      notRead: r.more ? [MORE] : [] as NotRead[] });
  };
  return {
    accounts: (_c: string) => run([], `${HOSTS.gtm}/accounts`, "account",
      (a) => ({ id: s(a?.accountId, 20), name: s(a?.name) })),
    containers: (_c: string, p: GtmPath) => run([p.account],
      `${base(p)}/containers`, "container", (x) => ({
        id: s(x?.containerId, 20), name: s(x?.name),
        publicId: s(x?.publicId, 30),
        usage: list(x?.usageContext, 10) })),
    workspaces: (_c: string, p: GtmPath) => run(
      [p.account, p.container], `${base(p)}/workspaces`, "workspace",
      (w) => ({ id: s(w?.workspaceId, 20), name: s(w?.name) })),
    tags: (_c: string, p: GtmPath) => run(
      [p.account, p.container, p.workspace], `${wk(p)}/tags`, "tag",
      toTag),
    triggers: (_c: string, p: GtmPath) => run(
      [p.account, p.container, p.workspace], `${wk(p)}/triggers`,
      "trigger", toTrigger),
    versions: (_c: string, p: GtmPath) => run(
      [p.account, p.container], `${base(p)}/version_headers`,
      "containerVersionHeader", (v) => ({
        id: s(v?.containerVersionId, 20), name: s(v?.name),
        deleted: v?.deleted === true, tags: s(v?.numTags, 10),
        triggers: s(v?.numTriggers, 10),
        variables: s(v?.numVariables, 10) })),
    version: (_c: string, p: GtmPath & { version: string }) =>
      version(reader, o, base(p), p),
  };
}

/** One version, or the live one when `version` is "live". */
async function version(reader: Reader, o: OauthOptions, base: string,
  p: GtmPath & { version: string }) {
  const live = p.version === "live";
  if (!ids(p.account, p.container) || (!live && !ids(p.version))) {
    return bad("an account, container or version number is digits only");
  }
  const url = live ? `${base}/versions:live`
    : `${base}/versions/${p.version}`;
  const r = await reader.begin().get({ service: "gtm", key: "gtm" }, url);
  if (!r.ok) return r;
  const j = r.json;
  return marketingOk({ version: { id: s(j.containerVersionId, 20),
    name: s(j.name), live, tags: (j.tag ?? []).slice(0, 500).map(toTag),
    triggers: (j.trigger ?? []).slice(0, 500).map(toTrigger),
    variables: (j.variable ?? []).slice(0, 500).map((v: any) => ({
      id: s(v?.variableId, 20), name: s(v?.name),
      type: s(v?.type, 40) })),
    readAt: at(o.now()), source: "tag-manager" as const } });
}
