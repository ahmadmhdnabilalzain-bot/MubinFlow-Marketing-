// The one rule for a step that gives up, on any order of any kind: our
// team is told once, with the order, the step and why. The notice holds
// ids only; the reason is kept in the record of the telling.
import type { JobEnv, JobRan } from "./jobs";

export async function tellGaveUps(e: JobEnv, client: string,
  ran: readonly JobRan[], at: string): Promise<void> {
  for (const r of ran.filter((x) => x.state === "gave-up")) {
    const day = /\d{4}-\d{2}-\d{2}$/.test(r.slot) ? "daily" : r.slot;
    const key = `${client}/${r.job}/${day}`;
    if (await e.records.get("gave-up-told", key)) continue;
    // `<kind>:<order>`; a job read by the day names no step of its own
    const order = r.job.split(":")[1] ?? r.job;
    const step = /^\d{4}-\d{2}-\d{2}$/.test(r.slot) ? "daily"
      : r.slot.startsWith(`${order}:`) ? r.slot.slice(order.length + 1)
        : r.slot;
    console.warn(`gave up: ${client} ${order} ${step}: ${r.why ?? ""}`);
    await e.host.ports.notify.put(client, { to: { kind: "operator" },
      kind: "to-read", refersTo: ["step-gave-up", order.toLowerCase(),
        step.toLowerCase()] });
    await e.records.put("gave-up-told", key, { order, step,
      why: r.why ?? "no reason given", at });
  }
}
