// "Already live" is said only after the host is read again: what serves
// may have been changed by the client since the record was written.
import { withHost, type DeployOptions, type HostRef }
  from "../credential";
import { look } from "../switch/look";

/** Whether the release or folder named `deployId` is what serves. */
export const stillServes = (options: DeployOptions, host: HostRef,
  deployId: string) => withHost(options, host, async (a) => {
  if (a.releases) return { yes: await a.releases.current() === deployId };
  if (a.files) return { yes:
    (await look(a.files)).names.includes(deployId) };
  return { yes: (await a.backup()).liveRef === deployId };
});

export const NOT_OURS = "what serves your site now is not the release we "
  + "published, so nothing was written";
