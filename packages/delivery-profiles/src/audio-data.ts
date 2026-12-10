// Audio ads: Spotify's own page, read 2026-12-10 (source
// "spotify-audio"). Other audio networks: confirm with the platform.
import { FX, own } from "./market-facts";
import { xrow, type ExtraProfile } from "./market-core";

const KB200 = 200 * 1024;

/** Settings an engine exports a spot with, from the row. */
const ENCODE = {
  tool: "ffmpeg" as const,
  audio: ["-c:a", "libmp3lame", "-b:a", "256k", "-ar", "44100",
    "-ac", "2", "-af", "loudnorm=I=-16:TP=-1:LRA=7"],
  container: ["mp3"],
  notes: ["WAV and OGG are also taken; MP3 at 256 kbps sits inside "
    + "the 192 to 320 kbps range."],
};

export const SPOTIFY_SPOT = xrow({
  id: "audio.spotify-spot", platform: "spotify",
  placement: "audio-ad", kind: "audio", use: "ad", paid: true,
  formats: ["mp3", "wav", "ogg"], lengthSeconds: { max: 30 },
  fileBytes: { max: 50 * 1024 * 1024 },
  audio: { required: true, channels: [2],
    sampleRateHz: { oneOf: [44100] }, bitRateKbps: { min: 192, max: 320 } },
  loudness: { targetLufs: -16, maxTruePeakDb: -1, toleranceLu: 1.5 },
  notes: ["Long-form music ads of up to 60 seconds are offered in "
    + "select markets only, skippable after 30: confirm with the "
    + "platform for the UAE.",
  "The page gives no true-peak limit; -1 dBTP is the product's "
    + "choice and is advice, not a refusal. A WAV has no bit rate "
    + "in the file's header the checker reads: it is skipped there.",
  "50 MB is held as 50 x 1024 x 1024 bytes."],
  facts: { ...FX("spotify-audio", "formats", "lengthSeconds",
    "fileBytes", "audio", "loudness.targetLufs", "loudness.toleranceLu"),
  "loudness.maxTruePeakDb": own("not stated on the page; -1 dBTP is "
    + "the figure the product holds for every spot") },
  encode: ENCODE,
});

const SQ = (id: string, placement: string, w: number, bytes: number,
  formats: string[], exact: boolean) => xrow({
  id, platform: "spotify", placement, kind: "image", use: "ad",
  paid: true, formats, fileBytes: { max: bytes },
  pixels: { min: { w, h: w }, ...(exact ? { max: { w, h: w } } : {}) },
  ratio: { min: 1, max: 1, tolerance: 0.01, label: "1:1" },
  facts: FX("spotify-audio", "formats", "fileBytes", "pixels.min",
    "ratio", ...(exact ? ["pixels.max"] : [])),
});

export const SPOTIFY_CANVAS = xrow({
  id: "audio.spotify-canvas", platform: "spotify",
  placement: "canvas", kind: "video", use: "ad", paid: true,
  formats: ["mp4", "mov"], pixels: { min: { w: 720, h: 1280 },
    max: { w: 720, h: 1280 }, deliver: { w: 720, h: 1280 } },
  lengthSeconds: { min: 3, max: 8 }, fileBytes: { max: KB200 },
  notes: ["The page says 200 KB for a video of 3 to 8 seconds; that "
    + "looks small: confirm with the platform."],
  facts: FX("spotify-audio", "formats", "pixels.min", "pixels.max",
    "pixels.deliver", "lengthSeconds", "fileBytes"),
});

export const AUDIO_PROFILES: ExtraProfile[] = [
  SPOTIFY_SPOT,
  SQ("audio.spotify-companion", "companion-image", 600, KB200,
    ["jpg", "png"], false),
  SQ("audio.spotify-podcast-card", "podcast-cta-card", 640, KB200,
    ["jpg"], true),
  SPOTIFY_CANVAS,
];
