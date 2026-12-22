// Before the client's access is accepted: does the token open each part
// of their account that the launch uses? Four reads, nothing written.
// A read that passes does not prove the token may also change that
// part; a token made with less than "Edit" is found at the launch.
// [unverified] Not read against a real account; a fake API stands in.
import { HostError, type HostCode } from "../adapter";
import { type Answer, ok, refuse } from "../answer";
import { withAccount, type DeployOptions, type HostRef }
  from "../credential";
import { account } from "./account";

/** The account permissions a launch needs, each with "Edit", and the
 * list read that shows the token reaches it. */
export const LAUNCH_RIGHTS = [
  { id: "pages", name: "Cloudflare Pages", read: "/pages/projects" },
  { id: "d1", name: "D1", read: "/d1/database" },
  { id: "kv", name: "Workers KV Storage",
    read: "/storage/kv/namespaces" },
  { id: "workers", name: "Workers Scripts", read: "/workers/scripts" },
] as const;
export type LaunchRight = (typeof LAUNCH_RIGHTS)[number]["id"];

export type AccessCheck = Answer<{ checked: true }>
  & { missing?: LaunchRight[] };

const NO_RIGHT: readonly HostCode[] = ["scope-too-narrow",
  "refused-by-host"];

export async function checkLaunchAccess(o: DeployOptions,
  h: { client: string; ref: string; accountId: string }):
  Promise<AccessCheck> {
  const ref: HostRef = { client: h.client, ref: h.ref, type: "cloudflare",
    facts: { accountId: h.accountId } };
  const missing: LaunchRight[] = [];
  const done = await withAccount(o, ref, async (http) => {
    const a = account(http, h.accountId);
    for (const right of LAUNCH_RIGHTS) {
      try { await a.call("GET", right.read); } catch (e) {
        if (!(e instanceof HostError) || !NO_RIGHT.includes(e.code)) {
          throw e;
        }
        missing.push(right.id);
      }
    }
    return {};
  });
  if (!done.ok) return done;
  if (!missing.length) return ok({ checked: true as const });
  return { ...refuse("scope-too-narrow", "the token lacks a permission "
    + "the launch needs", "client"), missing };
}
