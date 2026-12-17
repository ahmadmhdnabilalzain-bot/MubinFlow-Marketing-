// Cache probe: two identical ~6k-token calls, with and without the
// thinking level. Raw usageMetadata is printed. Cap USD 0.10 (meter).
import { gatedFetch, withUsage } from "../../../tools/lib/usage.mjs";
const URL_ = "https://mf-gemini-relay.mubinflow.workers.dev/"
  + "generativelanguage.googleapis.com/v1beta/models/"
  + "gemini-4-neon:generateContent";
const text = (salt) => Array.from({ length: 130 }, (_, i) =>
  `Note ${salt}-${i}: the physio clinic room ${i * 7 + 3} keeps ` +
  `towel stock ${(i * 31) % 97}, bed ${(i * 17) % 53}, and a sign on ` +
  `door ${(i * 13) % 41} for patients arriving at ${(i % 12) + 1}.`)
  .join("\n");
const ask = (salt, thinking) => withUsage({ job: "INT-cache-probe",
  step: "probe", role: "creative-director",
  root: process.env.MF_JOBS_ROOT }, async () => {
  const r = await gatedFetch(URL_, { method: "POST",
    headers: { "content-type": "application/json",
      "user-agent": "mubinflow-marketing-review/1" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: "You are a clerk." }] },
      contents: [{ role: "user", parts: [{ text: text(salt) },
        { text: "Reply with the single word ok." }] }],
      generationConfig: { maxOutputTokens: 256,
        ...(thinking ? { thinkingConfig: { thinkingLevel: "low" } }
          : {}) } }) });
  const j = await r.json();
  console.log(salt, thinking ? "thinking:low" : "no-thinking-cfg",
    r.status, JSON.stringify(j.usageMetadata ?? j).slice(0, 400));
});
const salt = process.argv[2];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
if (process.argv[3] === "two") {
  // (a) thinkingLevel low: same bytes twice, 4 s apart
  await ask(`${salt}B`, true); await wait(4000); await ask(`${salt}B`, true);
  // (b) no thinking config: same bytes twice, 1 s apart
  await ask(`${salt}C`, false); await wait(1000); await ask(`${salt}C`, false);
}
