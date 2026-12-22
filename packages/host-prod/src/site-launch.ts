// The launch steps' doors on the production host (W-GO-LIVE): the sealed
// host access (`site-host`) and our team's notice. The staging account
// and the owner's sending switch are settings read by the step itself.
import type { ProdHost } from "./build";

export const siteLaunchDoors = (h: ProdHost,
  env: Record<string, string | undefined>) => ({ "site-launch": {
  env, options: h.site.deploy,
  async tell(client: string, job: string, message: string) {
    console.warn(`${job}: ${message}`);
    await h.ports.notify.put(client, { to: { kind: "operator" },
      kind: "to-read", refersTo: ["site-launch", job] });
  },
} });
