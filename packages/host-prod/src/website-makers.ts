// The website order's makers on the production door (LEDGER 4lc, 4qp,
// 4sm, WL-4): the pictures, the design and the build, made through the
// host's model door (the Claude command line on the session, metered
// by the usage gateway under the order's job; no Anthropic API key and
// no batch route). The motion maker is joined only when the owner sets
// `MARKETING_MOTION_MAKER` and one is supplied; without it the step is
// a named gap and the client is not offered motion (WL-7).
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { REPO } from "./model-ask";

type Env = Record<string, string | undefined>;
export type Makers = Record<string, unknown>;
type Mod = { makersFor(d: object): Makers;
  motionJoined(m: Makers): boolean;
  canRender(d: object): Promise<boolean> };

/** The makers over the host's model door, or null where the tools
 * folder or the jobs root (the usage gateway's) is not there. */
export async function websiteMakers(env: Env, extra: object = {}):
Promise<{ makers: Makers; motion: boolean; made3d: boolean } | null> {
  const file = path.join(REPO, "tools/lib/website-makers.mjs");
  if (!env.MF_JOBS_ROOT || !fs.existsSync(file)) return null;
  const m = await import(pathToFileURL(file).href) as Mod;
  const deps = { live: true, arabicLive: true,
    judgeLive: true,
    ...(env.MARKETING_MOTION_MAKER === "on" ? { motionLive: true } : {}),
    jobsRoot: env.MF_JOBS_ROOT,
    ...(env.MARKETING_BRAND_DIR ? { brandDir: env.MARKETING_BRAND_DIR }
      : {}), ...extra };
  const makers = m.makersFor(deps);
  const motion = m.motionJoined(makers);
  return { makers, motion, made3d: motion && await m.canRender(deps) };
}
