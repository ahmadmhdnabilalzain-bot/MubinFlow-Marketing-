// A brand from their own logo file takes its colours from that file, as
// code counted them when it came in: never an empty list. A file that
// gave none is asked about once, in their own words; still unnamed, it
// is our team's, payment waits for it and the chat goes on (4lu).
import {
  MARKETING_INTAKE_FIELDS, marketingClientLine,
  type MarketingIntakeChatState,
} from "@payroll/contract";
import type { MarketingStore } from "../ports";
import { marketingAskGiven } from "./asked-row";
import { marketingKeyedId } from "./common";
import { marketingChatTongue } from "./intake-chat-file";
import { marketingMustRow, marketingOrderJob }
  from "./legal-must-rows";

type State = MarketingIntakeChatState;
type Said = { kind?: unknown; colours?: unknown;
  logo?: { file?: unknown; from?: unknown } };

const given = (b: unknown) => {
  const s = b as Said | undefined;
  return s?.kind === "existing" && Array.isArray(s.colours)
    ? s.colours.length : undefined;
};

/** The turn's brand with the file's colours, where it gave none. */
export function marketingLogoColoured(st: State, brand: unknown): unknown {
  const b = brand as Said | undefined;
  if (given(b) !== 0 || b!.logo?.from !== "client-upload") return brand;
  const files = new Set([b!.logo.file].flat());
  const found = st.uploads.filter((u) => files.has(u.ref)
    || files.has(u.name)).flatMap((u) => u.colours ?? []);
  return { ...b, colours: [...new Set(found)].map((hex) =>
    ({ hex, from: "client-upload" })) };
}

/** An existing brand still with no colour: it is not recorded. */
export const marketingColourless = (brand: unknown) => given(brand) === 0;

/** The logo file on the line, where code read it and found no colour,
 * on a service that keeps a brand none of which is yet recorded. */
export function marketingLogoUnread(st: State, line?: string) {
  if (!MARKETING_INTAKE_FIELDS[st.service].brandSource
    || st.brandSource?.kind === "existing") return undefined;
  const ref = line ?? st.floor["logoFiles"]?.file;
  return st.uploads.find((u) => u.ref === ref && u.colours?.length === 0);
}

/** What a turn does about an unread logo: "ask" puts our question, once;
 * an answer later that still names none makes it our team's. */
export function marketingColoursDue(st: State, t: {
  floor?: { field: string; file?: string | undefined }[] | undefined;
  brandSource?: unknown }): "ask" | "team" | undefined {
  const line = t.floor?.find((f) => f.field === "logoFiles")?.file;
  if (!marketingLogoUnread(st, line) || (given(t.brandSource) ?? 0) > 0) {
    return undefined;
  }
  const asked = st.logoColours?.asked;
  if (asked === undefined) return "ask";
  return !st.logoColours!.team && st.turns.slice(asked).some((x) =>
    x.from === "client" && !x.event) ? "team" : undefined;
}

/** With our team, and not yet in. */
export const marketingColoursOwed = (st: State) =>
  st.logoColours?.team === true && st.brandSource?.kind !== "existing";

export const marketingColoursLine = (st: State,
  key: "ask" | "team") => marketingClientLine(
  `app-client-chat.logo-colours-${key}`)[marketingChatTongue(st)];

/** What the payment page and the chat's list name while it waits. */
export const MARKETING_COLOURS_NEEDED =
  "our team is reading your logo's colours";

export const marketingColourRowId = (st: State) => marketingKeyedId(
  "logo-colours", st.client, st.order, st.logoColours?.file ?? "");

/** One row naming the file; done once the colours are in. */
export async function marketingColourRows(store: MarketingStore,
  st: State, at: string): Promise<boolean> {
  if (!st.logoColours?.team) return true;
  const id = marketingColourRowId(st);
  const name = st.uploads.find((u) => u.ref === st.logoColours!.file)?.name
    ?? "their logo";
  const r = await store.transaction(st.client, async (tx) => {
    const was = await tx.get(st.client, "task", id);
    if (was.ok) {
      return marketingColoursOwed(st)
        || was.record.state !== "waiting-for-person" ? was
        : tx.replace(st.client, "task",
          { ...was.record, state: "done" as const }, was.version);
    }
    if (was.code !== "not-found" || !marketingColoursOwed(st)) return was;
    return tx.create(st.client, "task", marketingMustRow(st.client, id, at,
      `Logo colours (order ${st.order}): we could not read the colours of `
      + `their logo file ${name}, and they named none. Open it and answer `
      + "\"settled: <its colours as #RRGGBB>\".",
      await marketingOrderJob(tx, st.client, st.order)));
  });
  return r.ok || r.code === "not-found";
}

/** The colours in a team answer, where it names any. */
export const marketingColoursIn = (answer: string): string[] =>
  /^\W*settled\s*[:：]/i.test(answer.trim())
    ? [...new Set([...answer.matchAll(/#?\b([0-9a-f]{6})\b/gi)]
      .map((m) => m[1]!.toUpperCase()))].slice(0, 4) : [];

/** The record with the team's colours laid on it, from their answer. */
export async function marketingColoursRuled(store:
  Pick<MarketingStore, "get">, st: State): Promise<State> {
  if (!marketingColoursOwed(st)) return st;
  const row = await store.get(st.client, "task", marketingColourRowId(st));
  if (!row.ok && row.code !== "not-found") throw new Error(row.message);
  const answer = row.ok ? marketingAskGiven(row.record) : null;
  const quoted = /(".*")\.$/s.exec(answer ?? "")?.[1];
  const colours = quoted ? marketingColoursIn(JSON.parse(quoted)) : [];
  const file = st.uploads.find((u) => u.ref === st.logoColours!.file);
  if (colours.length === 0 || !file) return st;
  return { ...st, brandSource: { kind: "existing",
    logo: { file: file.name, from: "client-upload" },
    colours: colours.map((hex) => ({ hex, from: "client-upload" as const })),
    fonts: [], tone: [], confirmedByClient: true } };
}
