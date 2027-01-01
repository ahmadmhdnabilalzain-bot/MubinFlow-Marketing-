// The production host's part of the client's one profile (LEDGER 4zq):
// a writer's brief with the profile in it, filled on first read from
// what the Store holds of earlier orders.
import {
  marketingChatted, marketingExamplesOf,
} from "@payroll/marketing/marketing";
import {
  profileStore, type ServiceRecords,
} from "@payroll/marketing-worker-service";
import { answersFor } from "@payroll/marketing-runner";
import fs from "node:fs";
import path from "node:path";
import {
  briefWithProfile, dossierOfOrder, giveFacts, readDossier,
  type ProfileBrief,
} from "../../../tools/lib/client-dossier.mjs";
import {
  productOfOrder, storeOlder,
} from "../../../tools/lib/client-dossier-store.mjs";
import {
  keepOrder, profileRefusals,
} from "../../../tools/lib/order-profile.mjs";
import type { ProdHost } from "./build";
import { pgRecords } from "./kv";

export { storeOlder };

type Env = Readonly<Record<string, string | undefined>>;

/** The one store of the client's profile: every service reads it here,
 * and the client's own page writes it here. */
export const profileRecords = (h: ProdHost, env: Env = process.env):
ServiceRecords => profileStore(env, () => pgRecords(h.db, h.time.iso));

/** A writer's brief with the client's profile in it, for the product
 * the order's chat is about. */
export async function profiled<B extends ProfileBrief>(
  records: ServiceRecords, store: ProdHost["ports"]["store"],
  client: string, brief: B, order?: string,
  task: "design" | "write" = "write") {
  const product = order
    ? await productOfOrder(store, client, order) : undefined;
  const made = await briefWithProfile(records, client, brief,
    { task, older: storeOlder(store), ...(product ? { product } : {}) });
  const clientExamples = order
    ? await marketingExamplesOf(store, client, { order }) : undefined;
  // every writer reads the client's own answers, whole (5dq)
  const said = await answersFor(store, client, order, null);
  return { ...made, ...(clientExamples ? { clientExamples } : {}),
    ...(said ? { clientAnswers: said } : {}) };
}

const SNAPSHOT = "client-profile.json";

type Held = { profile?: { file?: string; snapshot?: boolean } };

/** What the order holds of the client (amendments, picks, approvals)
 * goes to the app's one store. An order naming a profile file of its own
 * had it filed there as it was written. */
export async function fileOrder(h: ProdHost, client: string,
  file: string, env: Env = process.env): Promise<void> {
  const order = JSON.parse(fs.readFileSync(file, "utf8")) as Held;
  if (order.profile && !order.profile.snapshot) return;
  await keepOrder(profileRecords(h, env), client, order);
}

/** Why a paid step of this order is refused (4zq); null when it may. */
export function profileHold(file: string): string | null {
  const why = profileRefusals(JSON.parse(fs.readFileSync(file, "utf8")));
  return why.length ? why.join("; ") : null;
}

/** A website order's tools run over its folder, not this host's store:
 * before each step the client's profile is written beside the order file
 * and named in it. An order that names a profile of its own (our own
 * site's) keeps it. */
export async function orderProfile(h: ProdHost, client: string,
  file: string, env: Env = process.env): Promise<void> {
  await fileOrder(h, client, file, env);
  await orderAnswers(h, client, file);
  await orderChat(h, client, file);
  const order = JSON.parse(fs.readFileSync(file, "utf8")) as Held;
  if (order.profile && !order.profile.snapshot) return;
  const d = await readDossier(profileRecords(h, env), client,
    { older: storeOlder(h.ports.store) });
  if (!d.facts.length && !d.documents.length) return;
  const at = path.join(path.dirname(file), SNAPSHOT);
  whole(at, JSON.stringify(d));
  whole(file, `${JSON.stringify({ ...order,
    profile: { file: at, client, snapshot: true } }, null, 1)}\n`);
}

/** The client's own answers written on the order file, where the flow's
 * model calls read them (5dq). */
export async function orderAnswers(h: ProdHost, client: string,
  file: string): Promise<void> {
  const read = () => JSON.parse(fs.readFileSync(file, "utf8")) as
    { orderId?: string; clientSaid?: string };
  const said = await answersFor(h.ports.store, client, read().orderId,
    null);
  // read again: a payment may have been put on the file meanwhile
  const order = read();
  if (!said || order.clientSaid === said) return;
  whole(file, `${JSON.stringify({ ...order, clientSaid: said },
    null, 1)}\n`);
}

/** The order's own chats on the order file, as the ruler of the
 * engine road reads it: the tools road's ruler reads it there (5dp). */
async function orderChat(h: ProdHost, client: string, file: string) {
  const of = JSON.parse(fs.readFileSync(file, "utf8")) as
    { orderId?: string; jobNumber?: string };
  const said = await marketingChatted(h.ports.store, client,
    of.orderId ?? of.jobNumber);
  // read after the store: a payment may have been put on the file
  const order = JSON.parse(fs.readFileSync(file, "utf8")) as
    { chatSaid?: string[] };
  if (!said.length || order.chatSaid?.join("\n") === said.join("\n")) return;
  whole(file, `${JSON.stringify({ ...order, chatSaid: said }, null, 1)}\n`);
}

const whole = (file: string, text: string) => {
  fs.writeFileSync(`${file}.${process.pid}.tmp`, text);
  fs.renameSync(`${file}.${process.pid}.tmp`, file);
};

/** What each service is given of a client, all from the one store. */
export function profileDoors(h: ProdHost, env: Env = process.env) {
  const records = profileRecords(h, env);
  const older = storeOlder(h.ports.store);
  const facts = (client: string, task: "design" | "talk" | "write") =>
    giveFacts(records, client, { task, older });
  const brief = async (client: string) => JSON.stringify(await profiled(
    records, h.ports.store, client, { languages: ["en"] }));
  const block = async (client: string, order?: string) => [
    (await facts(client, "write")).block,
    await answersFor(h.ports.store, client, order, null),
  ].filter(Boolean).join("\n\n");
  return { records, facts, block, services: {
    website: async (client: string) => JSON.stringify(dossierFacts(
      dossierOfOrder({ client }, env))),
    "organic-social": brief,
    paid: brief,
    "search-optimisation": async (client: string, order?: string) => [
      await block(client, order),
      await marketingExamplesOf(h.ports.store, client,
        { service: "search-optimisation" })].filter(Boolean).join("\n"),
    "logo-identity": async (client: string) => JSON.stringify(
      (await facts(client, "design")).facts),
    intake: async (client: string) => JSON.stringify(dossierFacts(
      await readDossier(records, client, { older }))),
  } };
}

const dossierFacts = (d: { facts: { removedAt?: string | undefined;
  replacedBy?: string | undefined; say: string }[] }) =>
  d.facts.filter((f) => !f.removedAt && !f.replacedBy).map((f) => f.say);
