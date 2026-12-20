// Seeds a run folder with one client, its order and job, for a live
// run of the client API: prints the folder. Not part of the build.
import { jobWorld } from "../tests/job-world";

const w = await jobWorld();
console.log(JSON.stringify({ folder: process.env["MARKETING_RUN_FOLDER"],
  order: w.orderId, job: w.job }));
await w.kit.close();
process.exit(0);
