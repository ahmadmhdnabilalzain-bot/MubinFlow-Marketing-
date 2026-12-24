// tsx scripts/build-walk-in.ts <data.json> <out-folder>
import path from "node:path";
import { buildWalkIn } from "../src/walk-in/build";

const [data, out] = process.argv.slice(2);
if (!data || !out) throw new Error("usage: build-walk-in <data> <out>");
await buildWalkIn(path.resolve(data), path.resolve(out));
