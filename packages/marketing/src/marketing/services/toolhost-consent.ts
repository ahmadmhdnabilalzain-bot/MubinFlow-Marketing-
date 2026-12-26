// The client's yes to one material and one use of it, and their no,
// which stays until a later message of theirs says otherwise.
import type { MarketingOrderPicturesInput } from "@payroll/contract";
import { marketingThingKey } from "../ports/collections";
import { marketingClientRead } from "./client-word";
import type { MarketingToolEnv } from "./toolhost-types";

export const NO_YES = "the client's yes is needed: ask the client about "
  + "this very thing, then report their reply in `clientSaid`";

type Said = NonNullable<MarketingOrderPicturesInput["clientSaid"]>;
export type MarketingThing = { material: string; use: Said["use"] };
export type MarketingPermission =
  { ok: true; line: string; yes: boolean } | { ok: false; why: string };

const refuse = (why: string): MarketingPermission =>
  ({ ok: false, why: `${why}. ${NO_YES}` });

async function chatTurns(env: MarketingToolEnv) {
  const c = await env.ports.store.get(env.run.client, "intake-chat",
    env.run.client);
  return c.ok ? c.record.turns : [];
}

/** What was filed from a material the client turned down is taken out. */
async function withdraw(env: MarketingToolEnv, material: string) {
  const l = await env.ports.store.list(env.run.client, "web-material");
  for (const x of l.ok ? l.records : []) {
    if (x.record.source !== material && x.record.name !== material) continue;
    await env.ports.store.remove(env.run.client, "web-material",
      x.record.name, x.version);
  }
}

/** The answer of one message, checked and kept; why it grants nothing,
 * or the line of the yes. */
async function answered(env: MarketingToolEnv, thing: MarketingThing,
  said: Said): Promise<MarketingPermission> {
  if (said.material !== thing.material || said.use !== thing.use) {
    return refuse("that answer is about another thing or use");
  }
  const read = marketingClientRead(await chatTurns(env), said);
  if (!read.ok) return refuse(read.why);
  const key = marketingThingKey(thing);
  const all = await env.ports.store.list(env.run.client, "client-word");
  if (!all.ok) return refuse("what the client said before cannot be read");
  const old = all.records.find((x) => marketingThingKey(x.record) === key);
  const stale = old && (read.turn < old.record.turn || (read.answer === "yes"
    && read.turn === old.record.turn && old.record.answer !== "yes"));
  if (stale) {
    return refuse("the client has answered since, and not with a yes");
  }
  if (read.answer === "yes" && all.records.some((x) =>
    x.record.answer === "yes" && x.record.turn === read.turn
    && marketingThingKey(x.record) !== key)) {
    return refuse("that message already answered for another thing");
  }
  // a no stays until the client says otherwise: a doubt does not lift it
  const answer = old?.record.answer === "no" && read.answer === "unclear"
    ? "no" : read.answer;
  const now = await env.ports.clock.now();
  if (!now.ok) return refuse("no clock");
  const record = { client: env.run.client, ...thing, answer,
    words: said.words, question: said.question, turn: read.turn,
    date: now.instant };
  const kept = old
    ? await env.ports.store.replace(env.run.client, "client-word", record,
      old.version)
    : await env.ports.store.create(env.run.client, "client-word", record);
  if (!kept.ok) return refuse("the client's answer could not be filed");
  if (answer !== "yes") {
    await withdraw(env, thing.material);
    return refuse(`the client's answer is filed as ${answer}: nothing is `
      + "used");
  }
  return { ok: true, line: `client: ${said.words}`, yes: true };
}

/** May this material be used so? Without an answer the standing line
 * holds, unless the client has said no or left it unclear. */
export async function marketingPermission(env: MarketingToolEnv,
  thing: MarketingThing, said: Said | undefined, standing: string):
  Promise<MarketingPermission> {
  if (said) return answered(env, thing, said);
  const all = await env.ports.store.list(env.run.client, "client-word");
  if (!all.ok) return refuse("what the client said before cannot be read");
  const old = all.records.find((x) => marketingThingKey(x.record)
    === marketingThingKey(thing));
  return old && old.record.answer !== "yes"
    ? refuse(`the client's answer on file is ${old.record.answer}`)
    : { ok: true, line: `client: ${standing}`, yes: false };
}
