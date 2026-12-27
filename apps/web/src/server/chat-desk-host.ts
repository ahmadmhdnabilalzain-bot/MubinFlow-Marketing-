// The chat desk on this host (LEDGER 5bz): its records, the chats it
// drives, the small "are you there?" judge, the team's notice and the
// ticker that keeps talks alive and takes up what a restart left.
import { withAsides } from "../lib/thread";
import { randomUUID } from "node:crypto";
import {
  marketingHeldAlarm, marketingKeyedId, marketingUseLineFinder,
} from "@payroll/marketing/marketing";
import { chatStandIn } from "./chat-standin";
import { chatDesk, type ChatDesk } from "./chat-desk";
import { deskEngine } from "./chat-desk-engine";
import { deskIsDown, noteDesk, TICK_MS } from "./desk-health";
import { kit } from "./host";
import { talkStoreRefusal } from "./talk-store-start";
import { loadServer } from "./load";
import { records } from "./chat";

type Held = { desk?: Promise<ChatDesk>; timer?: NodeJS.Timeout };
const slot = ((globalThis as unknown as { __mubinDesk?: Held })
  .__mubinDesk ??= {});

/** Stand-in only: a plain match, no model. */
const standInJudge = async (text: string) => ({
  check: /are you (still )?there|where are you|هل أنت|وينك/i.test(text),
  more: text.length > 40 });

async function judge(text: string, client: string) {
  if (chatStandIn()) return standInJudge(text);
  const m = await loadServer<typeof import("./chat-presence")>(
    "chat-presence.ts");
  return m.judgePresence(text, client);
}

/** One alert for each `id` in the host's book, which our screens list and
 * a restart keeps: the notices' own list lives in memory. A host that
 * keeps files has no book: the log and the health address say it. */
async function alert(id: string, subject: string, message: string) {
  const book = (await kit()).prod?.alerts.book;
  // one for one cause and day (Gulf time), across restarts
  const day = new Date(Date.now() + 4 * 3_600_000).toISOString();
  const key = `work-stopped:${id}:${day.slice(0, 10)}`;
  if (!book || await book.get(key)) return;
  await book.put({ id: key, rule: "work-stopped", severity: "critical",
    client: null, subject, message, raisedAt: new Date().toISOString(),
    sends: {} });
}

async function team(client: string, talk: string, cause: string) {
  console.error(`chat ${client}/${talk} keeps failing: ${cause}`);
  const k = await kit();
  const at = await k.ports.clock.now();
  const now = at.ok ? at.instant : new Date().toISOString();
  // the one held row of this chat, on the Account Manager's list
  if (!await marketingHeldAlarm(k.ports.store, client, `chat ${talk}`,
    "your chat with us",
    // never a cut cause: whole on the row, or the row says where it is
    cause.length <= 300 ? `chat ${client}/${talk} keeps failing: ${cause}`
      : `chat ${client}/${talk} keeps failing; the whole cause is in the `
        + "server log", now,
    "run")) console.error(`no held row for chat ${client}/${talk}`);
  const r = await k.ports.notify.put(client, { to: { kind: "operator" },
    kind: "to-read", refersTo: ["team-queue", "chat-turn"],
    idempotencyKey: marketingKeyedId("chat-turn", client,
      `${talk}/${at.ok ? at.instant.slice(0, 13) : ""}`) });
  if (!r.ok) console.error(`chat notice not sent: ${r.message}`);
}

/** Where the talks are kept: the host's database, else the service's
 * folder (the run folder when none is named), as every service does;
 * memory only when no folder exists at all. */
export async function deskRecords() {
  // the database is named only once the host is open
  if (process.env["MARKETING_HOST"] === "prod") await kit();
  const m = await loadServer<typeof import("./social-view-node")>(
    "social-view-node.ts");
  const kept = m.serviceRecords();
  if (kept) return kept;
  const refusal = talkStoreRefusal(process.env, "file");
  if (refusal) throw new Error(refusal);
  return records();
}

async function make(): Promise<ChatDesk> {
  // old lines are picked by meaning; a stand-in host has no model
  if (!chatStandIn()) {
    marketingUseLineFinder(async (asked, lines, client) => (await
      loadServer<typeof import("./earlier-lines")>("earlier-lines.ts"))
      .findLines(asked, lines, client));
  }
  return chatDesk({ records: await deskRecords(), engine: await deskEngine(),
    id: `chat-${process.pid}-${randomUUID().slice(0, 8)}`,
    now: () => Date.now(), judge: (t) => judge(t, ""), team,
    log: (line) => console.error(line) });
}

/** The one desk of this process. */
export function desk(): Promise<ChatDesk> {
  return (slot.desk ??= make().catch((e) => {
    delete slot.desk;
    throw e;
  }));
}

/** Keeps every open talk moving, from the server's start: a restart
 * takes up what was running. Safe to call again. A desk that stops or
 * hangs is told to the team once, until a tick ends well again. */
export function startChatDesk(): void {
  if (slot.timer) return;
  noteDesk(false);
  let told = false;
  let cause = "no tick has ended";
  const say = () => {
    if (told) return;
    told = true;
    console.error(`chat desk stopped: ${cause}`);
    void alert("chat-desk", "chat desk stopped", "The chat desk "
      + `cannot move talks, so held replies wait: ${cause}`).catch((e) => {
      told = false;
      console.error(`chat desk alert not sent: ${String(e)}`);
    });
  };
  slot.timer = setInterval(() => {
    if (deskIsDown()) say();
    void desk().then((d) => d.sweep()).then(() => {
      noteDesk(false);
      told = false;
    }, (e) => {
      cause = String(e);
      noteDesk(true);
      say();
    });
  }, TICK_MS);
  slot.timer.unref();
}

/** A chat's turns with what was asked while we worked, in its place. */
export async function placed<T extends { from: string; text: string }>(
  client: string, talk: string, turns: T[]): Promise<T[]> {
  return withAsides(turns, await (await desk()).asides(client, talk));
}
