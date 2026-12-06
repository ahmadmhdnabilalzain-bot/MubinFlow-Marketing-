import { compileShot, coffeeShot, validateShot } from "../src";
import { simulateRapier } from "../src/sim-rapier";
import { createHash } from "node:crypto";
const c = compileShot(validateShot(coffeeShot({ width: 1080, height: 1920,
  seconds: 4 }, 150)));
const t0 = Date.now();
const t = await simulateRapier(c);
console.log("ms", Date.now() - t0);
const h = createHash("sha256").update(JSON.stringify(t)).digest("hex");
console.log(h.slice(0, 16));
import { writeFileSync } from "node:fs";
writeFileSync(process.argv[2]!, JSON.stringify(t));
