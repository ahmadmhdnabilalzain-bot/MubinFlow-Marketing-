// Real-server run. As root, in a tree with `pnpm install` done:
//   node tools/real-server/rs-run.mjs <tree> [--no-build]
// Its own Postgres, sign-in stub and scripted model, all on this machine;
// no paid call, no outside site. Prints PASS/FAIL, exit 1 on any FAIL.
// About 12 minutes.
import { createRequire } from "node:module";
import { afterDatabase, deploy, kills, outage } from "./cases.mjs";
import { page, signIn } from "./chat.mjs";
import { check, count, pgStop, sh, tree, W } from "./env.mjs";
import { database, seed } from "./seed.mjs";
import { end, live, portsFree, start } from "./servers.mjs";
import { model, stub } from "./stubs.mjs";

const servers = [stub.listen(54999, "127.0.0.1"),
  model.listen(54111, "127.0.0.1")];
try {
  await portsFree([3001, 3011, 3111, 3112]);
  if (!process.argv.includes("--no-build")) {
    console.log("building the web app");
    sh("NODE_OPTIONS=--import=tsx node_modules/.bin/next build",
      { cwd: `${tree}/apps/web`, maxBuffer: 1 << 26 });
  }
  database(); seed();
  const require = createRequire(`${tree}/package.json`);
  page.browser = await require("playwright").chromium.launch();
  page.ctx = await page.browser.newContext();
  await (await signIn0()).close();
  let app = await kills();
  app = await afterDatabase(app);
  await outage();
  const neu = await deploy(app);
  await end(neu, "SIGTERM");
} catch (e) {
  check("the run itself", false, String(e.message ?? e).slice(0, 400));
} finally {
  for (const p of [...live]) await end(p, "SIGKILL");
  await page.browser?.close();
  try { pgStop("immediate"); } catch { /* not started */ }
  for (const s of servers) { s.closeAllConnections(); s.close(); }
  console.log(`${count.failed} FAIL; logs in ${W}`);
  console.log(`ORDER CASES ${count.cases}, FAILED ${count.failed}`);
  process.exitCode = count.failed ? 1 : 0;
}
// the client's session is made on a first server start of its own
async function signIn0() {
  const app = await start();
  const p = await signIn(page.ctx, "own@local.test");
  await end(app, "SIGTERM");
  return p;
}
