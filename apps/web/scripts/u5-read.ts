// Prints the records the live run filed, read from its run folder.
// Usage: MARKETING_RUN_FOLDER=<folder> tsx scripts/u5-read.ts <job>
import { kit } from "../src/server/host";

const job = process.argv[2]!;
const k = await kit();
const pick = await k.ports.store.get("kestrel-bakery", "concept-pick", job);
console.log("FILED concept-pick:\n" + JSON.stringify(pick.ok
  ? pick.record : pick, null, 2));
const shown = await k.ports.store.list("kestrel-bakery", "shown-options");
console.log("FILED shown-options: " + JSON.stringify(shown.ok
  ? shown.records.map((r) => r.record) : shown));
const chat = await k.ports.store.get("kestrel-bakery", "intake-chat",
  "kestrel-bakery");
console.log("FILED intake-chat status: " + (chat.ok
  ? chat.record.status : "?"));
await k.close();
process.exit(0);
