// What a grant gives access to: the channel behind it, and the scopes
// it holds against the ones the connector uses.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { send, isId, type Ans, type Json } from "./call";
import { HOST, PLATFORM, type YtCtx } from "./ctx";
import { NEEDS } from "./pages";

/** The channels the grant owns; the one named, or the only one. */
export async function channelOf(ctx: YtCtx, client: string, token: string,
  pick?: string): Ans<{ channel: Json }> {
  const r = await send(ctx, { client, platform: PLATFORM }, token, {
    method: "GET", url: `${HOST.data}/channels`, query: {
      part: "snippet,contentDetails", mine: true, maxResults: 50 } });
  if (!r.ok) return r;
  const items: Json[] = Array.isArray(r.json.items) ? r.json.items : [];
  const fit = items.filter((c) => isId(c.id)
    && isId(c.contentDetails?.relatedPlaylists?.uploads)
    && (pick === undefined || c.id === pick));
  if (fit.length === 1) return marketingOk({ channel: fit[0] as Json });
  const names = items.map((c) => String(c.snippet?.title)).join(", ");
  return marketingRefuse(fit.length === 0 ? "not-found" : "invalid-input",
    fit.length === 0 ? "no channel behind this grant; channels seen: "
      + (names || "none") : "more than one channel fits; say which with "
      + `channelId; channels: ${names}`);
}

/** The scopes the connector uses that the grant lacks. Empty when the
 * platform did not say what was granted. */
export const missingFor = (scope: string | undefined): string[] =>
  scope === undefined ? [] : NEEDS.filter(
    (n) => !scope.split(" ").includes(n));

