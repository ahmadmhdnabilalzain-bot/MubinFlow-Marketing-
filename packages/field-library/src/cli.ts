import path from "node:path";
import { marketingDubaiDay } from "@payroll/contract";
import { cityById, CITIES } from "./cities";
import { buildRecord } from "./gather";
import { fixClient } from "./client";
import { LEAVES, leafById } from "./map";
import { fileReader, fileSource, offReader } from "./sources";
import { listDue, writeRecord } from "./store";

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
}

const today = () => arg("today")
  ?? marketingDubaiDay(new Date().toISOString());

async function run(): Promise<void> {
  if (process.env["MARKETING_FIELD_LIVE"] !== "1") {
    throw new Error("set MARKETING_FIELD_LIVE=1 to run on real candidates");
  }
  const out = arg("out"); const cands = arg("candidates");
  if (!out || !cands) throw new Error("--out and --candidates needed");
  const studies = arg("studies");
  const reader = studies ? fileReader(studies) : offReader;
  const sources = [fileSource("maps", cands)];
  const leaves = (arg("fields") ?? "").split(",").filter(Boolean);
  const city = cityById(arg("city") ?? "");
  if (!city || !leaves.length) throw new Error("--city and --fields needed");
  for (const id of leaves) {
    const leaf = leafById(id);
    if (!leaf) throw new Error(`unknown field: ${id}`);
    const r = await buildRecord(leaf, city, { sources, reader,
      today: today() });
    console.log(writeRecord(path.resolve(out), r));
  }
}

function show(): void {
  const acts = (arg("activities") ?? "").split(";");
  const price = arg("price");
  console.log(JSON.stringify(fixClient({ activities: acts,
    place: arg("place") ?? "", profile: arg("profile") ?? "",
    price: price ? Number(price) : null }), null, 2));
}

const cmd = process.argv[2];
if (cmd === "run") await run();
else if (cmd === "due") {
  const rows = listDue(path.resolve(arg("out") ?? "."), today());
  for (const d of rows) console.log(`${d.cityId} ${d.leafId} ${d.readAgainBy}`);
  if (!rows.length) console.log("nothing due");
} else if (cmd === "match") show();
else if (cmd === "map") {
  console.log(`${LEAVES.length} fields, ${CITIES.length} cities`);
} else {
  console.log("usage: run | due | match | map");
}
