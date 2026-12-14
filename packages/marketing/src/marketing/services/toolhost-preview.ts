// A preview is addressed by its id (`pv_` and 24 hex characters, and
// a path inside it if wanted), never by a free address. The id is
// resolved for this client and task alone; an id of another's, or one
// that is none, is refused. An address that is not an id goes to the
// ordinary rules of the tool, unchanged.
import {
  MARKETING_PREVIEW_ADDRESS, marketingSiteAddressCheck,
  type MarketingSiteAddress,
} from "@payroll/contract";
import type { MarketingToolEnv } from "./toolhost-types";

export type PreviewAddress =
  | { kind: "none" }
  | { kind: "found"; url: string; host: string }
  | { kind: "refused"; why: string };

/** Whether the text is written as a preview address. */
export const marketingIsPreviewAddress = (a: string) =>
  MARKETING_PREVIEW_ADDRESS.test(a.trim());

/** Resolves a preview address for the run's own client and task. */
export async function marketingPreviewOf(env: MarketingToolEnv,
  address: string): Promise<PreviewAddress> {
  const m = MARKETING_PREVIEW_ADDRESS.exec(address.trim());
  if (m === null) return { kind: "none" };
  const [, id = "", path = "/"] = m;
  const host = env.opts.workspace;
  if (!host) return { kind: "refused", why: "no workspace is connected, "
    + "so there is no preview to open" };
  if (/(^|\/)\.\.?(\/|$)|%|\\/.test(path)) {
    return { kind: "refused", why: "a path inside a preview is plain" };
  }
  const r = await host.resolvePreview(env.run.client, env.run.task.id, id);
  if (r === null) return { kind: "refused", why: "no such preview for "
    + "this task: make one with site_workspace (build, then preview)" };
  const url = `${r.baseUrl}${path.slice(1)}`;
  try { return { kind: "found", url, host: new URL(url).hostname }; } catch {
    return { kind: "refused", why: "the preview has no usable address" };
  }
}

/** The ordinary check of an address, or a preview's own: the one
 * place a tool turns an address into the page it opens. */
export async function marketingAddressOrPreview(env: MarketingToolEnv,
  address: string): Promise<MarketingSiteAddress> {
  const p = await marketingPreviewOf(env, address);
  if (p.kind === "none") return marketingSiteAddressCheck(address);
  return p.kind === "found" ? { ok: true, url: p.url, host: p.host }
    : { ok: false, why: p.why };
}

/** Whether the url is a page of this task's own preview. */
export async function marketingIsOwnPreview(env: MarketingToolEnv,
  url: string): Promise<boolean> {
  const host = env.opts.workspace;
  return host ? host.ownsUrl(env.run.client, env.run.task.id, url) : false;
}
