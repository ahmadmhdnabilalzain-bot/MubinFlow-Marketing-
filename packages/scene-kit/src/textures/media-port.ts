// Connects `TexturePort` to the Media port the engine already has, so
// a texture is bought through the same estimate, ceiling and record
// as any other picture. The shapes below are the ones Media answers
// with, written out so this package needs nothing from it.
import type { TexturePort } from "./generate";

type Answer<T> = ({ ok: true } & T) | { ok: false; message: string };

/** The parts of the Media port a texture needs. */
export type MediaLike = {
  estimate(client: string, r: MediaCall): Promise<Answer<{
    estimate: number }>>;
  generate(client: string, r: MediaCall): Promise<Answer<{
    result: string; actualCost: number }>>;
};
export type MediaCall = {
  piece: string; step: "generate"; stepId: string; component: string;
  kind: "image"; provider: string; model: string; requestSheet: string;
  asked: { width: number; height: number; format: "png" | "jpg" };
};

export type MediaPortOptions = {
  client: string; piece: string; component: string;
  /** Our best image model through the existing adapters. */
  provider?: string; model?: string;
  /** Stores the prompt (and any reference) as the request sheet. */
  writeSheet(prompt: string, reference?: Uint8Array): Promise<string>;
  readFile(ref: string): Promise<Uint8Array>;
  /** Set on purpose by a caller: a call estimated above this is not
   * made (USD micros). Left out, no ceiling applies. */
  maxCallMicros?: number;
};

export function mediaTexturePort(media: MediaLike, o: MediaPortOptions):
TexturePort {
  let counter = 0;
  return async (r) => {
    const sheet = await o.writeSheet(r.prompt, r.reference);
    const call: MediaCall = {
      piece: o.piece, step: "generate", stepId: `texture-${++counter}`,
      component: o.component, kind: "image",
      provider: o.provider ?? "google",
      model: o.model ?? "gemini-nano-banana-3", requestSheet: sheet,
      asked: { width: r.width, height: r.height, format: "png" },
    };
    const e = await media.estimate(o.client, call);
    if (!e.ok) throw new Error(`texture: estimate refused: ${e.message}`);
    if (o.maxCallMicros !== undefined && e.estimate > o.maxCallMicros) {
      throw new Error(`texture: estimate ${e.estimate} is over the `
        + `ceiling ${o.maxCallMicros}`);
    }
    const g = await media.generate(o.client, call);
    if (!g.ok) throw new Error(`texture: media refused: ${g.message}`);
    return { bytes: await o.readFile(g.result), costMicros: g.actualCost };
  };
}
