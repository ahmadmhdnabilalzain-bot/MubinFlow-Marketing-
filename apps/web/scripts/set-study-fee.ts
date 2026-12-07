// Sets the study fee in a run folder's operator settings, as the
// operator would. Usage: tsx scripts/set-study-fee.ts <folder> <AED>
import path from "node:path";
import { openFileHost } from "@payroll/marketing-host-file";
import { marketingFixture } from "@payroll/marketing/marketing";

const [folder, fee] = process.argv.slice(2);
if (!folder || !fee) throw new Error("usage: <folder> <fee, as 250.00>");
const r = await openFileHost(path.join(folder, "host"));
if (!r.ok) throw new Error(r.message);
const rec = marketingFixture("operator-settings-record");
const w = await r.host.ports.store.create("operator-own",
  "operator-settings", { ...rec, settings: {
    ...(rec.settings as object), studyFee: fee } });
if (!w.ok) throw new Error(w.message);
await r.host.close();
