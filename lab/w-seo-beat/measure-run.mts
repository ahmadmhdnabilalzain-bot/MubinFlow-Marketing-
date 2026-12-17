// Runs the static and speed readings on the five rivals and our own
// site, three speed visits each (the median is kept), and files the
// table: lab/w-seo-beat/measured.json and measured.md.
import fs from "node:fs";
import { measureStatic } from "./measure-static.mts";
import { marketingVitalsBands }
  from "../../packages/site-look/src/vitals";
import { measureSpeed } from "./measure-speed.mts";

const HOSTS = ["seosherpa.com", "ayrank.com", "digitalgravity.ae",
  "seotechexperts.ae", "mutant.ae", "mubinflow.ae"];
const EXE = "/opt/pw-browsers/chromium";
const med = (xs: number[]) => [...xs].sort((a, b) => a - b)[
  Math.floor(xs.length / 2)]!;

async function speed(host: string) {
  const runs = [];
  for (let i = 0; i < 3; i++) {
    runs.push(await measureSpeed(`https://${host}/`, EXE));
  }
  const ok = runs.filter((r) => !("error" in r)) as any[];
  if (ok.length === 0) return runs[0];
  const k = (f: string) => med(ok.map((r) => r[f]));
  const bands = marketingVitalsBands({ lcpMs: k("lcpMs"), cls: k("cls"),
    ttfbMs: k("ttfbMs") });
  return { visits: ok.length, ttfbMs: k("ttfbMs"), fcpMs: k("fcpMs"),
    lcpMs: k("lcpMs"), cls: k("cls"), bands, loadMs: k("loadMs"),
    requests: k("requests"), transferKb: k("transferKb") };
}

const rows = [];
for (const host of HOSTS) {
  console.log("measuring", host);
  rows.push({ ...(await measureStatic(host)), speed: await speed(host) });
}
const out = { measuredOn: new Date().toISOString().slice(0, 10),
  how: "static fetch + site-look/ai-visibility checks; Chromium phone "
    + "profile, unthrottled, median of 3", rows };
fs.writeFileSync(new URL("./measured.json", import.meta.url),
  JSON.stringify(out, null, 1));
console.log(JSON.stringify(out.rows.map((r) => [r.host, r.speed]), null, 1));
