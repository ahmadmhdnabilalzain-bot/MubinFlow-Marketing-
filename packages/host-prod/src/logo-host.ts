// The real logo makers on this host (5be): each order works in its own
// folder under the jobs root, is given the fact sheet from the client's
// intake and the rivals they uploaded, and publishes into the host's
// records, where the client's screen reads it.
import { marketingExamplesBlock, type MarketingExample }
  from "@payroll/contract";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { marketingUploadsNotRefused }
  from "@payroll/marketing/marketing";
import {
  marketingAnswersBlock, marketingChatKey, marketingClientLine,
  marketingAllowedOf }
  from "@payroll/contract";
import { logoEvents, openFact, queueClientMessage, type LogoMakers,
  type ServiceRecords } from "@payroll/marketing-worker-service";
import type { ProdHost } from "./build";
import { logoSheet } from "./logo-sheet";
import { publicDoor, wordsOf } from "./public-door";
import { serviceHost } from "./service-host";

const lib = (f: string) => import(pathToFileURL(path.resolve(
  import.meta.dirname, "../../../tools/lib", f)).href);

type Chat = { floor?: Record<string, { value: string }>; sector?: string;
  confirmedAt?: string; deliverables?: { list: string[];
    confirmedSha256?: string }; uploads?: { name: string; ref: string;
    at: string; field?: string }[]; benchmarks?: MarketingExample[] };

/** The client's own answers on their thread, by the fact asked. */
export type Given = { fact: string; text: string }[];

const FIELD: Record<string, string> = { "language": "language",
  "public address": "publicAddress", "public phone": "publicPhone",
  "public email": "publicEmail", "about the business": "about",
  "services": "services" };

function withGiven(floor: Record<string, string>, given: Given) {
  const out = { ...floor };
  let sector: string | undefined;
  for (const { fact, text } of given) {
    if (fact === "sector") sector = text.trim().toLowerCase()
      .replaceAll(" ", "-");
    // the two names are one answer in the form: the new one is added
    else if (fact.endsWith(" name")) {
      out["names"] = [out["names"], text].filter(Boolean).join(" / ");
    } else out[FIELD[fact]!] = text;
  }
  return { floor: out, sector };
}

export async function sheetOfIntake(h: ProdHost, client: string,
  given: Given = [], order?: string) {
  const c = await h.ports.store.get(client, "intake-chat",
    marketingChatKey(client, "logo-identity"));
  const st = (c.ok ? c.record : {}) as unknown as Chat;
  const { languagesAsked } = await lib("social-languages.mjs");
  const said = withGiven(Object.fromEntries(Object.entries(
    st.floor ?? {}).map(([k, v]) => [k, v.value])), given);
  const made = logoSheet({ floor: said.floor,
    sector: said.sector ?? st.sector, confirmedAt: st.confirmedAt,
    approved: st.deliverables?.confirmedSha256
      ? st.deliverables.list : [] },
  languagesAsked);
  if (!made.ok) return made;
  const own = await h.ports.store.get(client, "signup-account", client);
  publicDoor(wordsOf(made.sheet), marketingAllowedOf(c.ok
    ? [{ status: "handed-over", floor: Object.fromEntries(Object.entries(
      said.floor).map(([k, value]) => [k, { value }])) }] : [],
  own.ok ? own.record as never : undefined));
  const theirs = await marketingUploadsNotRefused(h.ports, client,
    (st.uploads ?? []).filter((u) => u.field === "rivalLogos"));
  const rivals = await Promise.all(theirs.map(async (u) => {
      const got = await h.ports.files.read(client, u.ref);
      if (!got.ok) {
        throw new Error(`rival logo ${u.name}: ${got.message}`);
      }
      return { name: u.name, bytes: got.bytes };
    }));
  // 5dq: the logo makers read every answer the client confirmed, whole
  // only the answers of this order
  const taken = c.ok ? (c.record as { order?: string }).order : undefined;
  const ofOrder = c.ok && (order === undefined || taken === order);
  const answers = ofOrder ? marketingAnswersBlock([{ turns: [],
    ...c.record as object, service: "logo-identity" } as never], null) : "";
  // the examples they like travel with the design brief (5dv)
  return { ...made, rivals, brief: { ...made.brief,
    ...(st.benchmarks ? { clientExamples:
      marketingExamplesBlock(st.benchmarks) } : {}),
    ...(answers ? { clientAnswers: answers } : {}) } };
}

/** Asks the client, on their message thread, for the next fact the kit
 * still needs; one at a time, so that a reply is one fact's answer. */
async function askForFact(h: ProdHost, records: ServiceRecords,
  client: string, order: string, fact: string) {
  const events = logoEvents(records);
  const list = await events.list(client, order);
  if (openFact(list) !== undefined) return;
  const at = h.time.iso();
  await events.add(client, order, { kind: "facts-asked", fact, at });
  const n = list.filter((e) => e.kind === "facts-asked").length + 1;
  const line = marketingClientLine("order.need-facts", {
    items: marketingClientLine(
      `order.fact.${fact.toLowerCase().replaceAll(" ", "-")}`).en });
  await queueClientMessage({ host: serviceHost(h), records }, { client,
    key: `logo/${order}/facts/${n}`, kind: "question", at, ...line });
}

export async function hostLogoMakers(h: ProdHost, records: ServiceRecords,
  jobsRoot: string): Promise<LogoMakers> {
  const { hostMakers } = await lib("logo-host-makers.mjs");
  const { orderPorts } = await lib("logo-ports-order.mjs");
  const events = logoEvents(records);
  return hostMakers({ records, root: path.join(jobsRoot, "logo"),
    events: (c: string, o: string) => events.list(c, o),
    sheetOf: async (c: string, o: string) => {
      const given = (await events.list(c, o))
        .flatMap((e) => (e.kind === "facts-given" ? [e] : []));
      const made = await sheetOfIntake(h, c, given, o);
      if (!made.ok) await askForFact(h, records, c, o, made.missing[0]!);
      return made;
    },
    ports: (dir: string, x: { brief: object; sheet: object;
      order: string; signed?: object }) => orderPorts({ dir,
      job: `logo-${x.order}`, order: x.order, brief: x.brief,
      sheet: x.sheet,
      signed: x.signed }) }) as LogoMakers;
}
