// The finished picture, written at each size asked and held to the
// colour check against its own lossless version. A file that fails is
// removed and refused; nothing else is written for the client.
import fs from "node:fs";
import path from "node:path";
import {
  colourCheck, type ColourCheck, type PictureBounds,
} from "@payroll/marketing-finish";
import {
  marketingExportAt, marketingJpeg, marketingPng, type MarketingRaster,
} from "@payroll/marketing-image-effects";
import { finishAdjust, type FinishValues } from "./controls";

export type FinishRequest = {
  picture: MarketingRaster; values: FinishValues;
  /** The long edges to write, for example 1080 and 1440. */
  sizes: number[];
  brand: { name: string; hex: string }[];
  /** A folder for this client's order; nothing is written elsewhere. */
  out: string; name: string; quality?: number;
  bounds?: Partial<PictureBounds>;
};

export type FinishedFile = { file: string; width: number; height: number;
  bytes: number; colour: ColourCheck };

export type FinishAnswer =
  | { ok: true; files: FinishedFile[] }
  | { ok: false; refusals: string[]; files: FinishedFile[] };

const SAFE_NAME = /^[a-z0-9][a-z0-9_-]{0,60}$/;

async function one(q: FinishRequest, done: MarketingRaster, edge: number):
  Promise<FinishedFile | string> {
  const r = marketingExportAt(done, edge);
  const stem = path.join(q.out, `${q.name}-${r.width}x${r.height}`);
  fs.writeFileSync(`${stem}.master.png`, marketingPng(r));
  fs.writeFileSync(`${stem}.jpg`, marketingJpeg(r, q.quality ?? 92));
  const colour = await colourCheck(`${stem}.master.png`, `${stem}.jpg`,
    r.width, r.height, q.brand, q.bounds);
  fs.rmSync(`${stem}.master.png`);
  if (!colour.ok) {
    fs.rmSync(`${stem}.jpg`);
    return `${r.width}x${r.height}: ${colour.problems.join("; ")}`;
  }
  return { file: `${stem}.jpg`, width: r.width, height: r.height,
    bytes: fs.statSync(`${stem}.jpg`).size, colour };
}

/** Finish one picture at each size; never throws for a bad request. */
export async function finishExport(q: FinishRequest):
  Promise<FinishAnswer> {
  if (!SAFE_NAME.test(q.name) || q.sizes.length === 0
    || q.sizes.some((s) => !(s >= 64 && s <= 8192))) {
    return { ok: false, files: [], refusals: [
      "the name or the sizes are not acceptable"] };
  }
  fs.mkdirSync(q.out, { recursive: true });
  const done = finishAdjust(q.picture, q.values);
  const files: FinishedFile[] = [];
  const refusals: string[] = [];
  for (const edge of q.sizes) {
    const r = await one(q, done, edge);
    if (typeof r === "string") refusals.push(r); else files.push(r);
  }
  return refusals.length === 0 ? { ok: true, files }
    : { ok: false, refusals, files };
}
