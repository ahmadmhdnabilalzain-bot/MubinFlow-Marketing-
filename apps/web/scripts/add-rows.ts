// Usage: tsx scripts/add-rows.ts <folder>
// Four rows both managers were silent on, for the team's page.
import { openPilot } from "@payroll/marketing-pilot";
import { CLIENT, ROOT, scripted } from
  "../../../packages/pilot/tests/kit";

async function main(folder: string) {
  const o = await openPilot({ folder, root: ROOT, session: scripted(),
    parallel: 4 });
  if (!o.ok) throw new Error(o.message);
  const at = new Date(Date.now() - 6 * 86_400_000).toISOString();
  // the maker row names a change that is not there: settling it is refused
  for (const subject of ["picture J-3 p3", "list 1a J-1 social-paper x",
    "maker 9 copy-deliverable", "new date ch9"]) {
    const list = subject.startsWith("list ");
    const w = await (o.pilot.ports.store as any).create(CLIENT, "alarm", {
      client: CLIENT, kind: "talk-held", subject, raisedAt: at,
      answerBy: at, figures: `held: ${subject}`, owner: "account-manager",
      clientWords: "Your account manager has been told.",
      shelf: list ? "run" : "client-words", escalatedAt: at,
      escalatedTo: "operations-manager" });
    if (!w.ok) throw new Error(w.message);
  }
  await o.pilot.close();
}

main(process.argv[2]!).catch((e) => { console.error(e); process.exit(1); });
