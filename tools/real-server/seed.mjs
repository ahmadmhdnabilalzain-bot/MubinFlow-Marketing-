// A fresh database with two clients and one paid website order.
import fs from "node:fs";
import { asPg, DBPORT, PG, pgStart, sh, tree, W } from "./env.mjs";
import { CONF, env } from "./servers.mjs";

export function database() {
  fs.mkdirSync(`${W}/pg`); fs.mkdirSync(`${W}/data`);
  sh(`chown postgres ${W}/pg ${W}/data`);
  asPg(`${PG}/initdb -D ${W}/data -A trust`);
  pgStart();
  sh(`psql -h 127.0.0.1 -p ${DBPORT} -U postgres -c "create role marketing `
    + `login createrole" -c "create database marketing owner marketing"`);
}
export function seed() {
  const file = `${tree}/packages/host-prod/zz-rs-seed.ts`;
  fs.writeFileSync(file, `
import { buildHost, parseConfig } from "./src/index";
const cfg = parseConfig(${JSON.stringify(CONF)});
const b = await buildHost((cfg as any).config, { env: process.env,
  migrate: false });
if (!b.ok) throw new Error(b.message);
const s = b.host.ports.store, at = new Date().toISOString();
let n = 0;
for (const [c, business, email] of [["demo-bakery", "Demo Bakery",
  "client@local.test"], ["mubinflow-site", "Own Demo", "own@local.test"]]) {
  n += 1;
  for (const [who, k, r] of [["operator-own", "client-number",
    { client: "operator-own", n, owner: c, at }],
  [c, "signup-account", { client: c, business, email,
    mobile: "+97150000000" + n, createdAt: at }],
  [c, "client-file", { client: c, number: "C-000" + n, strict: false,
    createdAt: at }]] as const) {
    const w = await s.create(who as string, k as never, r as never);
    if (!w.ok) throw new Error(k + " " + w.message);
  }
}
const day = (d: number) => new Date(Date.now() + d * 864e5)
  .toISOString().slice(0, 10);
const o = await s.create("mubinflow-site", "signup-order" as never, {
  id: "sample-order-45d", client: "mubinflow-site", tier: "standard",
  period: { start: day(-7), end: day(37), days: 45 }, service: "website",
  lines: [{ kind: "content", description: "picture post on instagram",
    quantity: 12, unitFils: 803, netFils: 9636 }], netFils: 9636,
  grossFils: 9636, creditFils: 0, state: "paid", startedAt: at,
  invoice: "INV-operator-own-2026-00001", notices: [],
  createdAt: at } as never);
if (!o.ok) throw new Error("order " + o.message);
await b.host.close();
process.exit(0);
`);
  const e = { ...env(`${W}/a.json`, 3111) };
  try {
    sh("node --import tsx src/cli.ts migrate",
      { cwd: `${tree}/packages/host-prod`, env: e });
    sh("node --import tsx zz-rs-seed.ts",
      { cwd: `${tree}/packages/host-prod`, env: e });
  } finally { fs.rmSync(file); }
}
