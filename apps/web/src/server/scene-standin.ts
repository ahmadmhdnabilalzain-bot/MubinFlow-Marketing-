// The recorded stand-in for the scene chat's seat, for browser tests
// only (LEDGER 4rl): a file of scripted turns named by
// MARKETING_SCENE_STANDIN, honoured only while the development sign-in
// is on, which a production start refuses (config.ts). A real order
// never reaches it; the seat through the door answers there.
import fs from "node:fs";
import type { SceneAgent, SceneAgentTurn } from
  "@payroll/marketing/marketing";

export function sceneStandIn(env: Record<string, string | undefined> =
  process.env): SceneAgent | null {
  const f = env["MARKETING_SCENE_STANDIN"];
  if (!f || env["MARKETING_DEV_SIGNIN"] !== "1") return null;
  const turns = JSON.parse(fs.readFileSync(f, "utf8")) as SceneAgentTurn[];
  let n = 0;
  return async () => {
    const t = turns[n++];
    if (!t) throw new Error("the stand-in ran out of turns");
    return t;
  };
}
