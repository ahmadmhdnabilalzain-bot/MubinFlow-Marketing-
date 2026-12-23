// Before a client's access to a host other than Cloudflare is accepted:
// is each fact a plain public address, and does the key open the place
// the site goes to? Reads only; nothing is written.
import { ok, refuse, type Answer } from "../answer";
import { withHost, type DeployOptions } from "../credential";
import { answerArgs } from "../form";
import { LAUNCH_HOSTS, type LaunchHost } from "../hosts";

const FOLDER = /^\/?[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)*$/;

/** The facts of a host other than Cloudflare, before anything is
 * sealed. `refuse` codes name the field that is wrong. */
export function hostFacts(type: string, facts: Record<string, string>):
  Answer {
  if (type === "cloudflare"
    || !(LAUNCH_HOSTS as readonly string[]).includes(type)) {
    return refuse("unknown-host", "that host is not one we put a site "
      + "live on", "client");
  }
  const folder = facts["docroot"];
  if (folder !== undefined && (!FOLDER.test(folder)
    || folder.split("/").includes(".."))) {
    return refuse("bad-folder", "the folder is not a plain folder path",
      "client");
  }
  return answerArgs({ hostType: type as LaunchHost, facts,
    submittedBy: "client-owner", ownerTick: true });
}

export async function checkHostAccess(o: DeployOptions,
  h: { client: string; ref: string; type: LaunchHost;
    facts: Record<string, string> }): Promise<Answer> {
  const done = await withHost(o, h, async (a) => ({
    probe: await a.probe() }));
  if (!done.ok) return done;
  return done.probe.state === "ok" ? ok({})
    : refuse("scope-too-narrow", done.probe.why
      ?? "the key lacks a permission", "client");
}
