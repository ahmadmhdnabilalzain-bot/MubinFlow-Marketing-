// The part of the logo screen that touches the worker service: loaded
// as Node loads it (never bundled). It holds no seat: the seat checks
// stay in logo-view.ts, which only hands in the seat's own client.
import {
  logoAct, logoEvents, logoEventsOver, logoState, logoWorkOf, mayAsk,
  openFact, pickState, type LogoAct, type LogoEvent,
} from "@payroll/marketing-worker-service";
import { serviceRecords, logoDelivery } from "./social-view-node";

async function eventsOf(client: string, order: string) {
  const r = serviceRecords()!;
  const own = logoEvents(r);
  const list = await own.list(client, order);
  return list.length ? { ev: own, list }
    : { ev: logoEventsOver(r),
      list: await logoEventsOver(r).list(client, order) };
}

export type LogoIdea = { id: string; name: string; set: number;
  picture: boolean };

export type LogoScreen = { step: string; done: boolean;
  ideas: LogoIdea[]; picked: string | null; pickSecondsLeft: number;
  canPick: boolean; canMore: boolean; canFeedback: boolean;
  canChange: boolean; canAccept: boolean; files: string[];
  zip: boolean;
  /** The logo brief, while it waits for the client's yes. */
  brief?: string;
  /** What the client asked for, in their own words, oldest first. */
  asked: string[] };

type Kept = { sets: { set: number; concepts: { id: string; name: string;
  picture?: { type: string; base64: string } }[] }[];
  kit?: Record<string, string>; kitBin?: Record<string, string> };

/** What the order's own records hold, and what may be done now. */
export async function screenOf(client: string, order: string):
Promise<LogoScreen | null> {
  const r = serviceRecords();
  if (!r) return null;
  const { list } = await eventsOf(client, order);
  const now = new Date().toISOString();
  const st = logoState(list as LogoEvent[], now);
  const work = await logoWorkOf(r, client, order) as Kept;
  const pick = pickState(list, now);
  const ideas = work.sets.flatMap((s) => s.concepts.map((c) =>
    ({ id: c.id, name: c.name, set: s.set, picture: !!c.picture })));
  const may = (what: "pick" | "more" | "revision-fact") =>
    ideas.length > 0 && mayAsk(list, now, what).ok;
  const made = list.some((e) => e.kind === "kit");
  const over = st.done === true
    || list.some((e) => e.kind === "accepted" && !made);
  const brief = st.step === "brief-approval" ? list.flatMap((e) =>
    (e.kind === "brief-written" ? [e.text] : [])).at(-1) : undefined;
  return { ...(brief ? { brief } : {}),
    step: st.step, done: st.done === true, ideas,
    picked: pick.picked, pickSecondsLeft: pick.secondsLeft,
    canPick: !over && !made && may("pick"),
    canMore: !over && !made && may("more"),
    canFeedback: !over && !made && may("revision-fact"),
    canChange: !over && made, canAccept: st.step === "review",
    files: made ? [...Object.keys(work.kit ?? {}),
      ...Object.keys(work.kitBin ?? {})].sort() : [],
    zip: !!await logoDelivery(client, order),
    asked: list.flatMap((e) => (e.kind === "feedback"
      || e.kind === "revision-asked") && e.text ? [e.text] : []) };
}

/** The picture of one idea, from the order's own files. */
export async function pictureOfIdea(client: string, order: string,
  id: string) {
  const r = serviceRecords();
  if (!r) return undefined;
  const work = await logoWorkOf(r, client, order) as Kept;
  return work.sets.flatMap((s) => s.concepts).find((c) => c.id === id)
    ?.picture;
}

/** Whether the order waits for a fact only the client has. */
export async function waitsForFact(client: string, order: string) {
  if (!serviceRecords()) return false;
  return openFact((await eventsOf(client, order)).list) !== undefined;
}

/** One act of the client on their own logo order. */
export async function act(ports: unknown, client: string, order: string,
  a: LogoAct) {
  const records = serviceRecords()!;
  const { ev } = await eventsOf(client, order);
  return logoAct({ records, host: { ports } } as never, ev, client, order,
    a, new Date().toISOString());
}
