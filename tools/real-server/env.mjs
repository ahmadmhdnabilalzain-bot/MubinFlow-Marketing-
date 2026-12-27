// The tree under test, this run's folder and its own Postgres.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

export const tree = path.resolve(process.argv[2] ?? ".");
export const W = fs.mkdtempSync("/var/tmp/rs-");
fs.chmodSync(W, 0o755);
export const PG = "/usr/lib/postgresql/16/bin";
export const DBPORT = 55433;
export const DB_URL = `postgres://marketing:x@127.0.0.1:${DBPORT}/marketing`;
export const sh = (c, o = {}) => execSync(c, { encoding: "utf8",
  stdio: ["ignore", "pipe", "pipe"], ...o }).trim();
export const asPg = (c) =>
  sh(`su postgres -s /bin/sh -c "${c}" >/dev/null 2>&1`);
export const q = (s) => sh(`psql -h 127.0.0.1 -p ${DBPORT} -U marketing `
  + `-d marketing -At`, { input: s, stdio: ["pipe", "pipe", "pipe"] });
export const sleep = (ms) => new Promise((f) => setTimeout(f, ms));
export const pgStart = () => asPg(`${PG}/pg_ctl -D ${W}/data -l ${W}/pg/log -w `
  + `-o '-p ${DBPORT} -c listen_addresses=127.0.0.1 -k ${W}/pg' start`);
export const pgStop = (m = "fast") =>
  asPg(`${PG}/pg_ctl -D ${W}/data -m ${m} stop`);

export const count = { failed: 0, cases: 0 };
export const check = (name, ok, more = "") => {
  count.cases += 1;
  if (!ok) count.failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${more ? ` (${more})` : ""}`);
};
