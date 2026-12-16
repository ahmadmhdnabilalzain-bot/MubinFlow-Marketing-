// Live run of the usage gateway (LEDGER 4la, 4kg). Real calls through
// tools/lib/usage.mjs, with the proxy holding the keys.
//   MF_JOBS_ROOT=lab/usage-ledger/jobs NODE_USE_ENV_PROXY=1 \
//     node lab/usage-ledger/live.mjs <setup|bad-model|voice|no-job|tiny>
import path from "node:path";
import {
  gatedFetch, jobDir, readUsage, withUsage, writeCap,
} from "../../tools/lib/usage.mjs";

const ROOT = process.env.MF_JOBS_ROOT ?? "lab/usage-ledger/jobs";
const RELAY = "https://mf-gemini-relay.mubinflow.workers.dev/"
  + "generativelanguage.googleapis.com/v1beta/models";
const MAIN = "INT-usage-ledger-lab", TINY = "INT-usage-ledger-tiny";
const as = (job, step, role, fn) => withUsage({ job, step, role,
  root: ROOT }, fn);

const GEMINI = (model) => gatedFetch(`${RELAY}/${model}:generateContent`, {
  method: "POST", headers: { "content-type": "application/json",
    "user-agent": "mubinflow-marketing-review/1" },
  body: JSON.stringify({ contents: [{ role: "user",
    parts: [{ text: "Reply with the single word OK." }] }] }) });

const VOICE = () => gatedFetch("https://api.elevenlabs.io/v1/"
  + "text-to-speech/21m00Tcm4TlvDq8ikWAM?output_format=mp3_22050_32", {
  method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ text: "Hello.", model_id: "eleven_v4_turbo" }) });

async function attempt(label, fn) {
  try {
    const r = await fn();
    console.log(`${label}: sent, HTTP ${r.status}`);
  } catch (e) { console.log(`${label}: ${e.message}`); }
}

const steps = {
  setup() {
    for (const [job, cap] of [[MAIN, 0.10], [TINY, 0.0001]]) {
      writeCap(jobDir(ROOT, job), cap);
      console.log(`${job}: cap USD ${cap}`);
    }
  },
  "bad-model": () => attempt("bad model name", () => as(MAIN,
    "live-failing-call", "operations-manager",
    () => GEMINI("gemini-no-such-model"))),
  voice: () => attempt("elevenlabs smallest", () => as(MAIN,
    "live-voice-call", "operations-manager", VOICE)),
  "no-job": () => attempt("call with no job", () => withUsage({
    step: "x", role: "operations-manager", root: ROOT },
  () => GEMINI("gemini-4-carbon"))),
  tiny: () => attempt("call over a tiny cap", () => as(TINY,
    "live-cap-call", "operations-manager",
    () => GEMINI("gemini-4-carbon"))),
};

const which = process.argv[2];
if (!steps[which]) throw new Error(`unknown step ${which}`);
await steps[which]();
console.log(`${path.join(ROOT, "internal")}: usage lines `
  + `${[MAIN, TINY].map((j) => `${j}=${readUsage(jobDir(ROOT, j)).length}`)
    .join(", ")}`);
