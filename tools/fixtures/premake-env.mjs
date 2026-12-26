// A child process of tools/pre-make.test.mjs: asks the real gateway for a
// picture with no injected gate config, and says what happened.
import { jobHome } from "../lib/job-home.mjs";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { gatedFetch, withUsage, writeCap } from "../lib/usage.mjs";

const root = fs.mkdtempSync(path.join(os.tmpdir(), "penv-"));
const dir = jobHome(root, "INT-env");
fs.mkdirSync(dir, { recursive: true });
writeCap(dir, 1);
let network = 0;
globalThis.fetch = async () => { network++; return new Response("{}"); };
let outcome = "went ahead";
try {
  await withUsage({ job: "INT-env", step: "s", role: "generation-"
    + "specialist", service: "website",
    root }, () => gatedFetch("https://queue.fal.run/google/"
    + "nano-banana-3", { method: "POST", body: JSON.stringify({ prompt:
      "a vase" }) }));
} catch (e) { outcome = e.constructor.name; }
console.log(JSON.stringify({ outcome, network }));
