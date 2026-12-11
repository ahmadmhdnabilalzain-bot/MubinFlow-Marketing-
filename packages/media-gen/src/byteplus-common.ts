// What the two BytePlus adapters share. Written from the pages
// https://docs.byteplus.com/en/docs/modelark/image-generation-api and
// https://ai.byteplus.com/ark/region:ap-southeast-1/docs/
// create-video-generation-task-api (and get-video-generation-task-api),
// read on 2026-12-11. The pages say: base URL
// https://ark.ap-southeast.bytepluses.com/api/v3; the key goes in
// `Authorization: Bearer`; an error answer holds error.code and
// error.message. They do not say: how long a film takes, or that a
// call may be repeated safely, so no call here is ever repeated.
// Not wired into the router: `ProviderId` in `types.ts` does not name
// "byteplus" yet (the lead adds it); until then these are plain
// functions the caller invokes with a key opened through `keys.ts`.
import type { ZodType } from "zod";
import { openKey } from "./keys";
import { BYTEPLUS } from "./prices-byteplus";
import { errorWords } from "./answer";
import type { CallContext, KeyConfig } from "./types";

export const BYTEPLUS_BASE = "https://ark.ap-southeast.bytepluses.com/api/v3";

/** What a BytePlus call needs of the context. */
export type ByteplusCall = Pick<CallContext,
  "key" | "http" | "timeoutMs" | "sleep">;

/** The BytePlus key, opened for one call and never kept. */
export const openByteplusKey = (k: KeyConfig) => openKey(k, BYTEPLUS);

/** The headers of one call; the key goes in this one header only. */
export const byteplusHeaders = (c: ByteplusCall) => ({
  "content-type": "application/json",
  authorization: `Bearer ${c.key}`,
});

/** A zod parse turned into one plain sentence, or the value. */
export function readInput<T>(schema: ZodType<T>, raw: unknown):
{ ok: true; value: T } | { ok: false; message: string } {
  const r = schema.safeParse(raw);
  if (r.success) return { ok: true, value: r.data };
  const i = r.error.issues[0];
  const where = i?.path.length ? `${i.path.join(".")}: ` : "";
  return { ok: false, message: `${where}${i?.message ?? "not valid"}` };
}

/** The provider's words for a refused call, with the key removed. */
export const byteplusWords = (res: { status: number; headers:
  Record<string, string>; body: Uint8Array }, key: string) =>
  `byteplus ${errorWords(res, key)}`;

/** Whether bytes start as a PNG or a JPEG, for the file extension. */
export function pictureKind(b: Uint8Array): "png" | "jpg" | null {
  if (b.length > 3 && b[0] === 137 && b[1] === 80 && b[2] === 78) {
    return "png";
  }
  if (b.length > 2 && b[0] === 255 && b[1] === 216) return "jpg";
  return null;
}

/** A reference picture as the pages want it: a data address. */
export const dataAddress = (p: { mime: string; data: string }) =>
  `data:${p.mime.toLowerCase()};base64,${p.data}`;
