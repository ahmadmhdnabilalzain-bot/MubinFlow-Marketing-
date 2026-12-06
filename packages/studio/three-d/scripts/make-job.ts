// Writes the compiled job for a named shot: tsx make-job.ts coffee out.json
import { writeFileSync } from "node:fs";
import { compileShot, coffeeShot, packShot, validateShot } from "../src";

const [, , name, out, w, h, secs, beans] = process.argv;
const size = { width: Number(w ?? 1080), height: Number(h ?? 1920),
  seconds: Number(secs ?? 4) };
const input = name === "pack" ? packShot(size)
  : coffeeShot(size, Number(beans ?? 150));
const c = compileShot(validateShot(input));
writeFileSync(out!, JSON.stringify({ ...c, textureDir: "." }));
console.log("job", c.instances.length, "instances", c.frames, "frames");
