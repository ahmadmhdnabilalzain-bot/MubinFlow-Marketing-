// The records of a client's social, logo and ads orders, read from the
// job's records folder for the timeline (LEDGER 4yn). Loaded as Node
// loads it (never bundled), like social-view-node; the seat check stays
// with the caller, and only the seat's own client's keys are read.
import { logoState } from "@payroll/marketing-worker-service";
import { serviceRecords } from "./social-view-node";
import type { AdsRaw, LogoRaw, SocialRaw } from "../lib/service-timeline";

const key = (c: string, o: string) => `${c}/${o}`;

export async function socialRaw(client: string, order: string):
Promise<SocialRaw> {
  const r = serviceRecords();
  if (!r) return { acts: [] };
  const k = key(client, order);
  return {
    facts: await r.get<SocialRaw["facts"]>("social-facts", k),
    rec: await r.get<SocialRaw["rec"]>("social-order", k),
    acts: (await r.list<SocialRaw["acts"][number]>("social-acts",
      `${k}/`)).map((x) => x.value),
    delivery: await r.get<SocialRaw["delivery"]>("social-delivery", k),
  };
}

export async function logoRaw(client: string, order: string):
Promise<LogoRaw> {
  const r = serviceRecords();
  const k = key(client, order);
  // an order paid before the logo jobs were wired keeps its events in
  // the second store; the jobs' own list wins when both hold the order
  const events = await r?.get<LogoRaw["events"]>("logo-events", k)
    ?? await r?.get<LogoRaw["events"]>("logo-order-events", k) ?? [];
  return {
    file: await r?.get<LogoRaw["file"]>("logo-order-file", k),
    events,
  };
}

export async function adsRaw(client: string, order: string):
Promise<AdsRaw> {
  const r = serviceRecords();
  const k = key(client, order);
  return {
    config: await r?.get<AdsRaw["config"]>("ads-order-config", k),
    state: await r?.get<AdsRaw["state"]>("ads-order", k),
  };
}

/** The logo order's own step, when the client is the one asked. */
export async function logoStep(client: string, order: string):
Promise<"pick" | "review" | undefined> {
  const r = await logoRaw(client, order);
  const { step } = logoState(r.events, new Date().toISOString());
  return step === "pick" || step === "review" ? step : undefined;
}

export type Halves = { logo?: string; website?: string };

/** The combined order an order is a half of, when it is one. */
export async function comboOf(client: string, order: string):
Promise<Halves | undefined> {
  const all = await serviceRecords()?.list<{ orders: Halves }>(
    "combo-order", `${client}/`);
  return all?.map((x) => x.value.orders).find((o) =>
    o.logo === order || o.website === order);
}
