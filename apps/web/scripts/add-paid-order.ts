// Gives a demo run folder's client one paid order: what a client needs
// before an account can be connected. Usage:
// tsx scripts/add-paid-order.ts <folder>
import path from "node:path";
import { CLIENT } from "../../../packages/pilot/tests/kit";
import { openFileHost } from "@payroll/marketing-host-file";

const folder = process.argv[2];
if (!folder) throw new Error("name the run folder");
const h = await openFileHost(path.join(folder, "host"), {});
if (!h.ok) throw new Error(h.message);
const made = await h.host.ports.store.create(CLIENT, "signup-order", {
  id: "order-demo-paid", client: CLIENT, service: "website",
  period: { start: "2026-12-07", end: "2027-01-05", days: 30 },
  tier: "start", lines: [{ kind: "service", description: "Fixture",
    quantity: 1, unitFils: 100, netFils: 100 }], netFils: 100,
  grossFils: 100, state: "paid", paidAt: "2026-12-07T09:00:00.000Z",
  notices: [], createdAt: "2026-12-01T09:00:00.000Z" });
if (!made.ok) throw new Error(made.message);
await h.host.close();
