// Free proof of the performance cues (W-VIDEO-ACTING): three briefs
// go through the real prompt builder; then the same briefs with the
// cues taken out show the flags. No model call, no spend. Run:
//   node --import tsx tools/video-acting-proof.mjs
import { buildPrompt } from "../packages/media-gen/src/prompt-build.ts";

const base = { version: 1, mode: "text", aspect: "9:16",
  ending: "resolve", sound: { mode: "off" } };

const shot = (o) => ({ move: "locked-off", ...o });

const briefs = {
  testimonial: { ...base, family: "muse", seconds: 6, shots: [shot({
    size: "close-up", subject: "Layla, a woman in her forties in a "
      + "cream headscarf and a long sleeved linen top",
    action: "looks at the tin in her hands, her eyes widen a little then "
      + "crinkle as a small smile starts at one lip corner, one slow "
      + "breath out, a slow blink, then she nods; she never looks at "
      + "the camera",
    cause: "the scent of cardamom reaches her",
    endState: "her smile settled, tin at chest height, eyes lifted",
    place: "a bright home kitchen", light: "window light" })] },
  sport: { ...base, family: "happy-wan", seconds: 5, shots: [shot({
    size: "wide", subject: "a young man in a tracksuit on a gym mat",
    action: "crouches and swings his arms back, springs off the mat, "
      + "the ball leaves his boot, his leg follows through, he lands on "
      + "both feet and steadies at real speed",
    cause: "the whistle", endState: "balanced, facing the net",
    place: "a school sports hall", light: "window light" })] },
  dance: { ...base, family: "happy-wan", seconds: 8, shots: [shot({
    size: "wide", subject: "three dancers in long sleeved tunics, left, "
      + "centre and right",
    action: "gather on beat one with a small step back, sweep both arms "
      + "out on beats two and three, the sleeves trail and settle, they "
      + "hold balanced on beat four, one beat apart in a wave",
    cause: "the music's downbeat", endState: "all three held still",
    place: "a bright studio with a wooden floor", light: "soft daylight",
    seconds: 8 })] },
};

const show = (name, spec) => {
  const r = buildPrompt(spec);
  console.log(`--- ${name} (${spec.family})`);
  if (!r.ok) return console.log("REFUSED", JSON.stringify(r.refusals));
  console.log(r.prompt);
  console.log("flags:", r.warnings.map((w) => w.code).join(", ") || "none");
};

console.log("A. with the performance cues");
for (const [n, s] of Object.entries(briefs)) show(n, s);

console.log("\nB. the same shots with the cues taken out");
const thin = {
  testimonial: "is very happy and proud of the tin",
  sport: "jumps and kicks the ball",
  dance: "dance together",
};
for (const [n, s] of Object.entries(briefs)) {
  show(n, { ...s, shots: s.shots.map((x) => ({ ...x,
    action: thin[n], cause: undefined, endState: undefined })) });
}
