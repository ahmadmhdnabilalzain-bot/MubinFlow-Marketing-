// Live scenario for U09: the real costing code and the real price
// tables on a test brief (a 30 s reel, a 6-slide carousel, a picture),
// beside a hand calculation from the same tables.
import {
  costMonth, renderSheet, planShots, pieceLines,
} from "../../../packages/spec-cost/src";
import { costAcross } from "../../../packages/spec-cost/src/sheet";
import {
  ELEVEN_PRICES, GOOGLE_CURRENT_PRICES, NB3_IMAGE_TOKENS, priceOf,
} from "../../../packages/media-gen/src";
import { REEL, CAROUSEL, PICTURE, SET } from
  "../../../packages/spec-cost/tests/kit";

const set = { ...SET, rate: 0.9 };
const m = costMonth([REEL, CAROUSEL, PICTURE], set);
console.log(renderSheet(m));
const across = costAcross(REEL, set,
  ["instagram.reel", "tiktok.short-film", "youtube.long-film"]);
console.log("\nreel on three platforms:",
  across.lines.map((l) => l.key).join(", "));

// Hand calculation, reel only, in AED micros.
const usd = 3.6725;
const toAed = (u: number) => Math.ceil(u * usd - 1e-6);
let hand = 0;
for (const s of planShots(REEL)) {
  const gen = Math.floor(s.seconds / 0.9 * 100 + 1e-6) / 100;
  hand += toAed(Math.ceil(1_000_000 * gen));
}
const chars = REEL.beats.reduce((n, b) => n + b.voice.length, 0);
hand += toAed(priceOf(ELEVEN_PRICES, "eleven_v4", chars) / 0.9);
hand += toAed(priceOf(ELEVEN_PRICES, "music", 1) / 0.9);
hand += toAed(priceOf(ELEVEN_PRICES, "eleven_text_to_sound_v3", 1) / 0.9);
hand += toAed(priceOf(GOOGLE_CURRENT_PRICES, "nano-banana-3:out-image",
  NB3_IMAGE_TOKENS["4K"]) / 0.9);
hand += Math.ceil(4.5 * 120 * 1e6);
const sheet = m.pieces[0]!.costAedMicros;
console.log(`\nreel sheet AED ${(sheet / 1e6).toFixed(2)}, hand `
  + `calculation AED ${(hand / 1e6).toFixed(2)}, match ${sheet === hand}`);
console.log("seconds generated for 30 s kept:",
  pieceLines(REEL, set).filter((l) => l.key.startsWith("video"))
    .reduce((n, l) => n + l.qty, 0).toFixed(2), "(cap 33.33 = 30 / 0.9)");
