// tsx scripts/build-walk-in.ts <data.json> <out> [--trial] [--copy=f.json]
// --trial stands in pages marked "words not written yet"; without it a
// build whose opening leads anywhere but full product pages is refused.
// --copy shows a trial's product pages with the order's filed words.
import path from "node:path";
import { buildWalkIn } from "../src/walk-in/build";

const args = process.argv.slice(2);
const [data, out] = args.filter((a) => !a.startsWith("--"));
const copy = args.find((a) => a.startsWith("--copy="))?.slice(7);
if (!data || !out) throw new Error("usage: build-walk-in <data> <out>");
await buildWalkIn(path.resolve(data), path.resolve(out),
  { trial: args.includes("--trial"),
    ...(copy ? { copy: path.resolve(copy) } : {}) });
