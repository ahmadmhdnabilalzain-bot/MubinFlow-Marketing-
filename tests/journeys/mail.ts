// The send step of a journey (LEDGER 4sy): the runner's own scheduler
// and mail steps, at the journey's clock, with the recorder as the mail
// provider. Only a message the sender really sent counts as told, so a
// journey that waits on silence runs this where the live runner would.
import { recorderTransport } from "../../packages/host-prod/src";
import { runnerSteps } from "../../packages/host-prod/src/runner-steps";
import type { World } from "./world";

/** Hands queued notes to the outbox and drains it. Quiet hours hold
 * mail here as they do live. */
export async function sendMail(w: World) {
  const transport = recorderTransport();
  const steps = runnerSteps(w.h, { ...w.wiring,
    mail: { transport, why: "journey" } }, "journey")
    .filter((s) => s.id === "scheduler" || s.id === "mail-outbox");
  for (const s of steps) await s.run();
  return transport.sent;
}
