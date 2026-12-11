// `web_capture` with `glance: true` (LEDGER 4ec): one look at a social
// profile that a page of the client's own site, read in this task,
// linked. The checks come first and are answers, not errors; the host
// counts the call and writes the audit entry around `marketingWebGlance`.
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  MARKETING_WEB_LIMITS, marketingSiteIsSocial,
} from "@payroll/contract";
import { marketingOk } from "../ports";
import { marketingWebKeep } from "./toolhost-web-keep";
import { marketingWebDefault } from "./toolhost-web-types";
import type {
  MarketingToolAnswer, MarketingToolEnv,
} from "./toolhost-types";

/** What a sign-in wall is told, so the agent writes it down. */
const WALL_WORDS = "write \"not seen: behind a sign-in\" for this page; "
  + "do not look for a way round it";

/** What a refused glance is told. */
const HOW = "a glance is allowed only for a social profile that a page "
  + "of the client's own website linked: read that page first with "
  + "web_read, then glance at a profile it linked, once";

/** Host and path, so the same profile written two ways is one. */
const norm = (a: string): string => {
  try {
    const u = new URL(a);
    return `${u.hostname.toLowerCase().replace(/^www\./, "")}${
      u.pathname.replace(/\/+$/, "")}`;
  } catch { return a; }
};

/** The social addresses of the links a read page gave. */
export const marketingWebSocialSeen = (links: readonly { href: string }[]):
  string[] => links.map((l) => l.href).filter(marketingSiteIsSocial)
  .slice(0, MARKETING_WEB_LIMITS.seenLinks);

/** Why a glance at the address is not allowed, or null if it is. */
export async function marketingWebGlanceWhy(env: MarketingToolEnv,
  url: string): Promise<string | null> {
  if (!marketingSiteIsSocial(url)) return "a glance is for a social "
    + "profile page; use the ordinary capture for a site";
  const { run, ports } = env;
  const all = await ports.store.list(run.client, "web-use",
    (x) => x.task === run.task.id);
  if (!all.ok) return "the task's earlier calls could not be read";
  const mine = all.records.map((r) => r.record);
  if (mine.some((x) => x.glance === true && norm(x.address) === norm(url))) {
    return "this profile was already looked at in this task; a glance "
      + "is one look per profile";
  }
  if (!mine.some((x) => (x.seen ?? []).some((s) => norm(s) === norm(url)))) {
    return `no page of the client's site read in this task linked this `
      + `profile; ${HOW}`;
  }
  return null;
}

/** Makes the glance and answers; the pictures are kept as evidence. */
export async function marketingWebGlance(env: MarketingToolEnv,
  url: string, notice: string): Promise<MarketingToolAnswer> {
  const dir = mkdtempSync(join(tmpdir(), "mf-glance-"));
  try {
    const tools = env.opts.web ?? marketingWebDefault();
    const r = await tools.glance(url, { out: dir,
      seconds: MARKETING_WEB_LIMITS.glanceSeconds });
    if (!r.ok) return marketingOk({ output: { asData: true, notice,
      status: r.status, why: r.why } });
    const { out: _o, files, picture, ...g } = r.glance;
    const k = await marketingWebKeep(env, dir, files);
    const id = k.kept.find((x) => x.name === picture)?.ref;
    return marketingOk({ output: { asData: true, notice,
      status: g.signInWall ? "walled" : "glanced",
      ...(g.signInWall ? { why: WALL_WORDS } : {}),
      glance: { ...g, picture: id ? `file:${id}` : null },
      files: k.kept.map((x) => ({ name: x.name, id: x.ref })),
      notKept: k.left } });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
