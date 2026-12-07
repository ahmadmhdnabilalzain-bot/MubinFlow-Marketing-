// Values shared by many rows, with the facts that go with them.
import { own, np } from "./facts";

/** Loudness no platform page read states; the product's choice. */
export const LOUD = { targetLufs: -14, maxTruePeakDb: -1, toleranceLu: 2,
  toleranceBasis: "no platform page read states a tolerance; EBU R 128 "
    + "(tech.ebu.ch/docs/r/r128.pdf, third-party, not a platform) "
    + "allows 0.5 LU on its own target; 2 LU is the product's "
    + "judgement for a file made to a streaming level, read 2026-12-07",
  toleranceJudgement: true };
export const LOUD_FACT = own("no platform page read states a target; "
  + "the product delivers -14 LUFS integrated, -1 dBTP, as a level "
  + "that needs no turning down on a phone");

/** Margins Meta publishes for 9:16 ads (top, bottom, sides). */
export const META_ZONE = { unit: "fraction" as const, top: 0.14,
  bottom: 0.35, left: 0.06, right: 0.06 };

export const NO_BITRATE = np("no bit rate above which the platform "
  + "re-encodes is published; the figure is the YouTube 1080p table "
  + "(8 Mbps at 30 fps) used as a stand-in, as the pack's rule says");

export const NO_AUDIO = np("audio settings are not published for this "
  + "placement; AAC-LC stereo 48 kHz 128 kbps is the common figure "
  + "every platform that states one accepts");
