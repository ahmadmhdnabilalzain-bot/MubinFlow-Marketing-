// Sending a film's bytes to the address TikTok gave, in order, chunk
// by chunk. The address holds a token for one hour, so it is sealed
// like any other secret and its reference is the only thing a ledger
// keeps; a call that stopped part-way resumes from the chunk count.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { send, type Ans } from "./api";
import { TOKEN_PURPOSE, type TtCtx } from "./ctx";
import type { Steps } from "./ledger";
import { chunkOf, chunkPlan, mimeOf } from "./media";

/** Whether an upload address is one TikTok's pages show: https, on a
 * host of tiktokapis.com. An address from an answer is data and is
 * not followed anywhere else. */
export const isUploadUrl = (u: unknown): u is string => {
  if (typeof u !== "string" || u.length > 600) return false;
  try {
    const x = new URL(u);
    return x.protocol === "https:" && /(^|\.)tiktokapis\.com$/
      .test(x.hostname) && !x.username && !x.hash;
  } catch { return false; }
};

/** Keeps the upload address sealed and notes its reference. */
export async function keepAddress(ctx: TtCtx, client: string,
  url: string, steps: Steps) {
  const u = new URL(url);
  u.searchParams.forEach((v) => ctx.known.add(v));
  const s = await ctx.o.secrets.seal(client,
    { purpose: TOKEN_PURPOSE, value: url });
  if (!s.ok) return marketingRefuse("invalid-input", "the upload "
    + "address was not accepted");
  await steps.set("addressRef", s.ref);
  return marketingOk();
}

async function addressNow(ctx: TtCtx, client: string, steps: Steps):
  Ans<{ url: string }> {
  const ref = steps.get("addressRef");
  const o = ref ? await ctx.o.secrets.open(client, ref, ctx.o.adapter)
    : undefined;
  if (!o?.ok || !isUploadUrl(o.value)) return marketingRefuse(
    "platform-error", "the upload address is gone; the post must be "
    + "started again with a new key");
  new URL(o.value).searchParams.forEach((v) => ctx.known.add(v));
  return marketingOk({ url: o.value });
}

/** Sends the chunks not yet sent. */
export async function sendFilm(ctx: TtCtx, client: string,
  film: { path: string; size: number }, ref: string,
  plan: { chunk: number; count: number },
  steps: Steps): Ans<object> {
  const a = await addressNow(ctx, client, steps);
  if (!a.ok) return a;
  for (let i = Number(steps.get("sent") ?? 0); i < plan.count; i += 1) {
    const c = await chunkOf(film, plan, i);
    const r = await send(ctx, { client }, "", { method: "PUT",
      url: a.url, noAuth: true, bytes: { data: c.data, headers: {
        "content-type": mimeOf(ref), "content-range": c.range,
        "content-length": String(c.data.length) } } });
    if (!r.ok) return r;
    const last = i === plan.count - 1;
    if (r.status !== (last ? 201 : 206)) return marketingRefuse(
      "platform-error", `TikTok said: HTTP ${r.status} for chunk `
      + `${i + 1} of ${plan.count}`);
    await steps.set("sent", String(i + 1));
  }
  return marketingOk();
}

export { chunkPlan };
