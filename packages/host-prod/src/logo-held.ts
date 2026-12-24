// What the real logo makers need that this host does not have (5aw, 4ts,
// 4tr). While anything is missing a logo order waits with the reason: no
// stand-in ever serves a real order.
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { LogoMakers } from "@payroll/marketing-worker-service";

type Env = Record<string, string | undefined>;
const lib = (f: string) => import(pathToFileURL(path.resolve(
  import.meta.dirname, "../../../tools/lib", f)).href);

export async function logoMissing(env: Env): Promise<string[]> {
  const { judgingOpenHere } = await lib("judging-hold.mjs");
  const { config } = await lib("pre-make.mjs");
  const { modelFaults } = await lib("logo-symbol.mjs");
  return [
    ...(env["MF_JOBS_ROOT"] ? []
      : ["the paid picture door has no jobs folder (MF_JOBS_ROOT)"]),
    ...(judgingOpenHere() ? []
      : ["no judge and no letter reader: judging is held (4ts)"]),
    ...(config().visualMaking?.paused
      ? ["picture making is paused (4tr)"] : []),
    ...modelFaults("nano_banana_3") as string[],
    // no signed fact sheet is made from the intake, and the client's
    // pick reads no route of the real makers
    "the real logo makers are not connected to this host's orders",
  ];
}

/** Makers that make nothing and say why, for every step. */
export function heldMakers(reason: () => Promise<string>): LogoMakers {
  const no = async () => ({ ok: false as const, code: "failed" as const,
    message: await reason() });
  return { routes: no, adjust: no, revise: no, fix: no, kit: no,
    gates: no, approve: no, deliver: no,
    maySpend: async () => ({ ok: false as const,
      reason: await reason() }) };
}
