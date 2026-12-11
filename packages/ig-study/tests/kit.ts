import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  recordedAudio, recordedDescriber, recordedFetcher, recordedOcr,
  recordedSource, type Seams,
} from "../src";
import { makeAccount } from "./fixture";

export const NOW = new Date("2026-12-11T00:00:00Z");

export function rig() {
  const root = mkdtempSync(path.join(tmpdir(), "ig-study-"));
  const fx = makeAccount(root, "rivala");
  const seams: Seams = {
    source: recordedSource(fx.posts, 12),
    fetcher: recordedFetcher(fx.files),
    audio: recordedAudio({
      "m0.mp4": { voice: "human", music: true, changeBy2s: false } },
    { voice: "none", music: false, changeBy2s: false }),
    ocr: recordedOcr({
      rivala_00: { text: "Oak cot", cutOff: false },
      rivala_03: { text: "عرض خاص", cutOff: false },
      rivala_05: { text: "50% off, today on", cutOff: true },
      rivala_02: { text: "Cot", cutOff: false } }),
    describer: recordedDescriber() };
  return { root, fx, seams, work: path.join(root, "work") };
}
