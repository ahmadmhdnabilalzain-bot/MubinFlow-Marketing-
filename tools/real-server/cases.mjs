// The cases: kills, a database that goes, an outage page, a deploy.
import fs from "node:fs";
import { answered, B, holding, once, page, say, signIn }
  from "./chat.mjs";
import { check, pgStart, pgStop, q, sleep, W } from "./env.mjs";
import { end, health, locks, start } from "./servers.mjs";
import { stall } from "./stubs.mjs";

export async function kills() {
  let app = await start();
  await say("PROOF-ONE please note this");
  await answered("PROOF-ONE", 60); once("a plain chat turn", "PROOF-ONE");
  await holding("PROOF-HOLDA", "kill me mid turn");
  await end(app, "SIGKILL"); stall.hold = false; app = await start();
  let s = await answered("PROOF-HOLDA", 240);
  once("kill -9 mid turn", "PROOF-HOLDA", `${s}s`);
  await holding("PROOF-HOLDB", "the container is replaced mid turn");
  await end(app, "SIGKILL"); stall.hold = false;
  const left = locks();
  for (const f of left) {
    const at = `${W}/jobs/${f}`;
    fs.writeFileSync(at, fs.readFileSync(at, "utf8")
      .replace(/"boot":"[^"]*"/, '"boot":"another-boot"'));
  }
  check("a dead server's lock was left", left.length > 0, `${left.length}`);
  app = await start();
  const polls = [];
  s = await answered("PROOF-HOLDB", 300,
    async () => polls.push(await health()));
  once("kill -9, lock of another boot", "PROOF-HOLDB", `${s}s`);
  check("/health through the lock wait", polls.length > 5
    && polls.every((h) => h.code === 200), `${polls.length} polls, slowest `
    + `${Math.max(...polls.map((h) => h.ms))}ms`);
  return app;
}
export async function afterDatabase(app) {
  pgStop(); await sleep(5000);
  check("/health with the database down answers", (await health()).code > 0);
  pgStart(); await sleep(8000);
  await say("PROOF-PG after the database came back");
  await answered("PROOF-PG", 90);
  once("Postgres restart, app stays up", "PROOF-PG");
  await holding("PROOF-HOLDC", "server and database die together");
  await end(app, "SIGKILL"); pgStop("immediate"); stall.hold = false;
  await sleep(3000); pgStart(); app = await start();
  const s = await answered("PROOF-HOLDC", 300);
  once("server and database killed together", "PROOF-HOLDC", `${s}s`);
  return app;
}
export async function outage() {
  const c = await page.browser.newContext();
  const p = await signIn(c, "client@local.test");
  const get = async (u) => c.request.get(B() + u, { maxRedirects: 0,
    headers: { cookie: (await c.cookies())
      .map((k) => `${k.name}=${k.value}`).join("; ") } });
  const paths = ["/client/messages", "/client/orders",
    "/client/messages?q=a+b"];
  for (const u of paths) {
    check(`signed in: ${u}`, (await get(u)).status() === 200);
  }
  pgStop();
  const away = [];
  for (const u of paths) {
    const to = (await get(u)).headers()["location"] ?? "";
    const rel = to.replace(/^https?:\/\/[^/]+/, "")
      .replace(/^\/marketing/, "");
    const w = rel.startsWith("/away") ? await get(rel) : null;
    check(`database down: ${u} -> the outage page`, w?.status() === 503
      && !w.headers()["set-cookie"], `${w?.status() ?? to}`);
    away.push(rel);
  }
  await p.goto(`${B()}/client/messages`);
  pgStart();
  await p.waitForURL((u) => !u.pathname.includes("/away"),
    { timeout: 90_000 }).catch(() => {});
  check("the open page comes back by itself",
    p.url().endsWith("/client/messages"), p.url());
  for (const [i, rel] of away.entries()) {
    const loc = (await get(rel)).headers()["location"] ?? "";
    check(`back to ${paths[i]}`, loc === `/marketing${paths[i]}`, loc);
  }
  for (const to of ["//evil.example", "/client/../sign-in",
    "/client/%2e%2E/x", "https://evil.example/client"]) {
    const loc = (await get(`/away?to=${encodeURIComponent(to)}`))
      .headers()["location"];
    check(`away?to=${to} stays`, loc === "/marketing/client", loc);
  }
  await c.close();
}
export async function deploy(old) {
  await holding("PROOF-HOLDD", "the old server holds this turn");
  q("delete from host_kv where area='runner'");
  const neu = await start("b", 3112, 3011);
  stall.hold = false;
  await Promise.all([say("PROOF-NEWA typed on the new one", 3112),
    say("PROOF-OLDB typed on the old one")]);
  await sleep(45_000);
  check("both answer /health", (await health()).code === 200
    && (await health(3011)).code === 200);
  const s = await end(old, "SIGTERM");
  check("the old one stops on SIGTERM", s >= 0, `${s}s`);
  for (const tag of ["PROOF-HOLDD", "PROOF-OLDB", "PROOF-NEWA"]) {
    await answered(tag, 180); once("two servers on one database", tag);
  }
  const twice = q("select count(*) from (select 1 from host_kv where "
    + "area in ('svc/client-message','outbox','notify/inbox') group by "
    + "area, key having count(*) > 1) x");
  const same = q("select count(*) from (select 1 from records where "
    + "collection='alarm' group by client, record->>'subject', "
    + "record->>'kind' having count(*) > 1) x");
  check("no notice or row twice", twice === "0" && same === "0");
  return neu;
}
