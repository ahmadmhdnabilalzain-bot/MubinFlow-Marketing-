// The client's motion choice, made through the app's own server
// function (apps/web/src/server/data/mine-motion.ts): it writes the
// order file by the flow's own `motion` move (WL-6).
import { writeMotion } from "../../apps/web/src/server/data/mine-motion";

export const chooseMotion = (client: string, job: string, motion: string,
  env: Record<string, string | undefined>) =>
  writeMotion(client, job, motion, env);
