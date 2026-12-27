// Makes a run folder with a made-up bakery that has a paid website
// order, a build on a private link and a passed quality check, so the
// client job page has something to show. Prints the folder and job.
//   npx tsx scripts/seed-job-screens.ts [staging-port]
import { CLIENT, jobWorld } from "../tests/job-world";
import { payByEvent } from "../tests/pay-by-event";
import { seedBuild } from "../tests/job-stage-view";

async function main() {
  const port = process.argv[2] ?? "3199";
  // the invented client has answered the website questions: a sale needs it
  const w = await jobWorld({ list: true });
  await payByEvent(w.w, CLIENT, w.orderId);
  await seedBuild(w.kit, w.job, { url:
    `https://localhost:${port}/ (password, noindex)` });
  console.log(`FOLDER ${process.env["MARKETING_RUN_FOLDER"]}`);
  console.log(`JOB ${w.job}`);
  await w.kit.close();
}
main().then(() => process.exit(0), (e) => { console.error(e);
  process.exit(1); });
