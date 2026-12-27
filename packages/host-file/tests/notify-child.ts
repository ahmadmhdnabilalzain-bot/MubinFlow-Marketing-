// Puts notices and dies without closing anything.
import { marketingKeyedId } from "@payroll/marketing/marketing";
import { openFileHost } from "../src";

const r = await openFileHost(process.argv[2]!,
  { allowInsideRepository: true });
if (!r.ok) process.exit(2);
for (let i = 1; i <= 3; i += 1) {
  const key = marketingKeyedId("team-matter", "demo-bakery", `k-${i}`);
  const sent = await r.host.ports.notify.put("demo-bakery", {
    to: { kind: "operator" }, kind: "to-read",
    refersTo: ["team-queue", "ads-held"], idempotencyKey: key });
  console.log(JSON.stringify({ sent }));
}
process.kill(process.pid, "SIGKILL");
