// The single-use `state` of a sign-in, for both TikTok sign-ins: made
// only for a return address on the allow-list and for one seat at the
// screen, taken once, by that seat, within ten minutes.
import { randomBytes, randomUUID } from "node:crypto";
import {
  marketingOk, marketingRefuse,
} from "@payroll/marketing/marketing";
import type { Ans } from "./api";
import type { TtCtx } from "./ctx";
import { nowMs } from "./session";

const STATE_MINUTES = 10;
const bad = (m: string) => marketingRefuse("invalid-input", m);
export const seatOk = (v: unknown): v is string => typeof v === "string"
  && /^[A-Za-z0-9._:-]{1,120}$/.test(v);

/** Keeps a new state for the client; `kind` keeps the two sign-ins'
 * states apart. */
export async function makeState(ctx: TtCtx, client: string, kind: string,
  i: { redirectUri?: unknown; seat?: unknown }):
  Ans<{ state: string }> {
  if (!seatOk(i?.seat)) return bad("seat");
  const to = String(i.redirectUri);
  if (!/^https:\/\/[^\s#?]{1,500}$/.test(to)
    || !(ctx.o.redirectUris ?? []).includes(to)) {
    return bad("that return address is not one that was allowed");
  }
  const at = await nowMs(ctx);
  if (at === undefined) return bad("the clock gave no time");
  const state = randomBytes(24).toString("base64url");
  await ctx.ledger.put(client, `${kind}:${state}`, { shape: "",
    op: "state", steps: { at: String(at), redirect: to, seat: i.seat } });
  return marketingOk({ state });
}

/** The steps of a state that is this client's, this seat's and young
 * enough, claimed so that only one caller uses it. */
export async function takeState(ctx: TtCtx, client: string, kind: string,
  i: { state?: unknown; seat?: unknown }) {
  const at = await nowMs(ctx);
  if (typeof i?.state !== "string" || i.state.length > 100
    || at === undefined) return undefined;
  const key = `${kind}:${i.state}`;
  const seen = await ctx.ledger.get(client, key);
  const s = seen?.steps;
  if (!seen || !s?.at || s.used || s.seat !== i.seat
    || at - Number(s.at) > STATE_MINUTES * 60_000) return undefined;
  if (ctx.ledger.claim) {
    const c = await ctx.ledger.claim(client, key, { shape: "", op: "state",
      steps: {}, owner: randomUUID(), until: at + 60_000 }, at);
    if (!c.mine || c.entry.steps.used) return undefined;
  }
  await ctx.ledger.put(client, key, { ...seen,
    steps: { ...s, used: "1" } });
  return s;
}
