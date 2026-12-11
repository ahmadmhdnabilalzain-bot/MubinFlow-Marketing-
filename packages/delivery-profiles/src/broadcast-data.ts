// UAE broadcast delivery. No broadcaster's or regulator's page was
// read (EXTRA_NOT_FOUND): every row says "confirm with the platform".
// The loudness figures are EBU R 128, a third-party recommendation,
// read 2026-12-06 (source "ebu-r128"); the rest is the product's.
import { np, own, tp } from "./market-facts";
import { xrow, type ExtraProfile } from "./market-core";

const CONFIRM = "confirm with the platform: the channel's traffic desk "
  + "gives the delivery sheet and the Media Council number for the spot";

const LOUD = { targetLufs: -23, maxTruePeakDb: -1, toleranceLu: 0.5,
  toleranceBasis: "EBU R 128 allows 0.5 LU on its own target "
    + "(tech.ebu.ch/docs/r/r128.pdf, third-party, not a UAE page)" };
const LOUD_FACTS = {
  "loudness.targetLufs": tp("ebu-r128", "EBU R 128 target; no UAE "
    + "page read states one: " + CONFIRM),
  "loudness.maxTruePeakDb": tp("ebu-r128", "EBU R 128 maximum "
    + "true peak; " + CONFIRM),
  "loudness.toleranceLu": tp("ebu-r128", "EBU R 128 tolerance; "
    + CONFIRM),
  "loudness.toleranceBasis": tp("ebu-r128", "EBU R 128, not a UAE "
    + "page; " + CONFIRM),
};

export const BROADCAST_TV = xrow({
  id: "broadcast.uae-tv-hd-spot", platform: "uae-broadcast",
  placement: "tv-hd-spot", kind: "video", use: "ad", paid: true,
  formats: ["mxf", "mov"], container: ["mxf", "mov"],
  pixels: { min: { w: 1920, h: 1080 }, max: { w: 1920, h: 1080 },
    deliver: { w: 1920, h: 1080 } },
  frameRate: { deliver: 25 }, video: { chroma420: false },
  audio: { required: true, codec: ["pcm_s24le"], channels: [2],
    sampleRateHz: { oneOf: [48000] } },
  loudness: LOUD, lengthSeconds: { min: 5, max: 120 },
  notes: ["25 frames a second follows the 50 Hz of the region; the "
    + "spot length list, the codec (a mezzanine such as ProRes 422 or "
    + "XDCAM HD 422) and the slate are the broadcaster's: " + CONFIRM],
  facts: { formats: np(CONFIRM), container: np(CONFIRM),
    "pixels.min": np(CONFIRM), "pixels.max": np(CONFIRM),
    "pixels.deliver": own("full HD, the common shape"),
    "frameRate.deliver": own("25 fps for a 50 Hz region; " + CONFIRM),
    "video.chroma420": own("a broadcast mezzanine is 4:2:2; " + CONFIRM),
    audio: np("24-bit PCM stereo 48 kHz is the common sheet; " + CONFIRM),
    ...LOUD_FACTS, lengthSeconds: np("5 to 120 s covers common "
      + "spots; " + CONFIRM) },
});

export const BROADCAST_RADIO = xrow({
  id: "broadcast.uae-radio-spot", platform: "uae-broadcast",
  placement: "radio-spot", kind: "audio", use: "ad", paid: true,
  formats: ["wav"], lengthSeconds: { min: 5, max: 90 },
  audio: { required: true, codec: ["pcm_s24le", "pcm_s16le"],
    channels: [2], sampleRateHz: { oneOf: [48000, 44100] } },
  loudness: LOUD,
  notes: ["Radio networks in the UAE publish no sheet that was found: "
    + CONFIRM],
  facts: { formats: np(CONFIRM), lengthSeconds: np(CONFIRM),
    audio: np("PCM WAV at 44.1 or 48 kHz is the common sheet; "
      + CONFIRM), ...LOUD_FACTS },
});

export const BROADCAST_PROFILES: ExtraProfile[] =
  [BROADCAST_TV, BROADCAST_RADIO];
