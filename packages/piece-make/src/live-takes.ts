// The live TakeMaker: takes through media-gen's Media port (its
// `generate` checks a paid call in full first and stores the file
// through Files). OFF unless `on` is true: a host switches it on with a
// connected key; nothing here holds a key or makes a call by itself.
import path from "node:path";
import type { MarketingMedia, MarketingMediaRequest }
  from "@payroll/marketing/marketing";
import { toAed } from "@payroll/marketing-spec-cost";
import type { Pool } from "./par";
import type { TakeMaker, TakeRequest } from "./types";

export interface LiveTakes {
  on: boolean; media: MarketingMedia; client: string;
  /** The request sheet (prompt, references) stored for a take; its ref. */
  sheetFor(r: TakeRequest): Promise<string>;
  /** Copies a stored result to a local file. */
  fetchTo(ref: string, file: string): Promise<void>;
  /** The vendor's calls in flight for the whole process, shared by
   * every piece (a `Pool` of the vendor's in-flight limit); without
   * it the vendor's own queue takes the excess. */
  gate?: Pool;
}

const off = () => new Error("the live take maker is off: switch it on "
  + "with a connected key");

function requestOf(r: TakeRequest, sheet: string): MarketingMediaRequest {
  return { piece: r.shot.id, step: "generate",
    stepId: `${r.shot.id}-c${r.clip + 1}-t${r.take}`,
    component: r.shot.id, kind: "video", provider: r.shot.route.route,
    model: r.shot.model, requestSheet: sheet,
    asked: { width: r.width, height: r.height, frameRate: r.fps,
      lengthSeconds: r.seconds, format: "mp4" } };
}

export function liveTakes(o: LiveTakes): TakeMaker {
  return {
    async estimate(r) {
      if (!o.on) throw off();
      const e = await o.media.estimate(o.client,
        requestOf(r, await o.sheetFor(r)));
      if (!e.ok) throw new Error(e.message);
      return toAed(e.estimate);
    },
    async generate(r, dir) {
      if (!o.on) throw off();
      const ask = async () => o.media.generate(o.client,
        requestOf(r, await o.sheetFor(r)));
      const g = await (o.gate ? o.gate.run(ask) : ask());
      if (!g.ok) throw new Error(g.message);
      const file = path.join(dir, `${r.shot.id}-c${r.clip + 1}-t`
        + `${r.take}.mp4`);
      await o.fetchTo(g.result, file);
      return { file, costAedMicros: toAed(g.actualCost) };
    },
  };
}
