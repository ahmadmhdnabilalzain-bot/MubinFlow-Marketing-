// The worker of the live rehearsal: the production wiring of the order
// machines over the real database, the card path's model calls answered
// by the recorded stand-ins (USD 0). It is its own process, so it can be
// killed and started again. Every stand-in call is logged, start and
// end, to show what ran twice.
import { workRound } from "../../../packages/queue/src";
import {
  machinesOf, orderStarter, wiringOf,
} from "../../../packages/host-prod/src";
import { runnerSteps } from "../../../packages/host-prod/src/runner-steps";
import { cardSeams } from "./seams";
import { openHost } from "./common";

const STEPS = new Set(["jobs", "paid"]);

async function main() {
  const h = await openHost();
  const wiring = await wiringOf(h, process.env,
    { website: { cards: cardSeams() } });
  h.useStartOrder(orderStarter(h, await machinesOf(h, wiring, "proof")));
  const steps = runnerSteps(h, wiring, "proof")
    .filter((s) => STEPS.has(s.id));
  console.log(`worker up: ${steps.map((s) => s.id).join(", ")}`);
  for (;;) {
    await workRound({ db: h.db, now: h.time.ms, id: "proof-w", slots: 1,
      handlers: h.queue.handlers, settings: h.queue.settings });
    for (const s of steps) {
      await s.run().catch((e) => console.log(`${s.id}: ${String(e)}`));
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
