// Live run of the video rule (4y). Copy into packages/engine and run:
//   npx tsx video-live.ts > ../../lab/gaps/u02/video-output.txt
import { marketingStandingCovers } from "./src/marketing/standing-cover";
import { marketingLifecycleRow } from "./src/marketing/common";
import { CLIENT, recordOf, TODAY } from "./tests/marketing/outward-kit";

for (const id of ["video-deliverable", "copy-deliverable"]) {
  const row = marketingLifecycleRow(id) as { clientApproval: string;
    waivedBy?: string[] };
  const records = [recordOf("released-content-calendar", { id: "r-1" })];
  const r = marketingStandingCovers({ artifact: id, client: CLIENT,
    level: 2, today: TODAY, records, waivedBy: row.waivedBy ?? [] });
  console.log(id, row.clientApproval, JSON.stringify(r));
}
