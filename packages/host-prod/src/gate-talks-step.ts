// The runner's step that finishes the release gate's talks left open
// (a failed ruling, a stopped run): the piece need not be gated again.
import { marketingGateTalksTakeUp } from "@payroll/marketing/marketing";
import { panelRuler } from "@payroll/marketing-reader-panel";
import type { ProdHost } from "./build";
import { eachClient } from "./each-client";
import { gateSeat } from "./gate";
import type { RunnerStep } from "./runner-steps";

export function gateTalksStep(h: ProdHost): RunnerStep {
  return { id: "gate-talks", agent: "operations-manager",
    everyMs: 10 * 60_000, run: async () => {
    const all = await h.ports.store.operatorViewClientIds();
    if (!all.ok) throw new Error(all.message);
    const seats = panelRuler(h.session, h.config.vendors.model.name);
    await eachClient(all.clients, async (client) => {
      await gateSeat(client, () => marketingGateTalksTakeUp(h.ports.store,
        client, seats, h.time.iso()));
    });
  } };
}
