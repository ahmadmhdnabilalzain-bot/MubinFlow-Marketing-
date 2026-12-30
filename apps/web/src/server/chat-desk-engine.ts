// What the desk drives: each of a client's chats, by the talk's name.
// "website" or a service id is the intake chat; "adjust:<job>",
// "scene:<job>" and "concept:<job>:<order>" are the order's own chats.
// The page checks who may write before a word is kept.
import { marketingChatKey,
  type MarketingIntakeService } from "@payroll/contract";
import { tooLong } from "@payroll/marketing-client-api/limits";
import { marketingSceneStateStore, MARKETING_UPLOAD_SECRET }
  from "@payroll/marketing/marketing";
import { answeredIn, recordTurns, runChat } from "./chat";
import type {
  DeskEngine, DeskSaid, DeskTurn, Step, Wanted,
} from "./chat-desk";
import { guardedKit } from "./chat-desk-guard";
import { silent } from "./chat-desk-quiet";
import { kit } from "./host";
import type { HostKit } from "./kit";
import type { Seat } from "./seat";
import { orderChat } from "./chat-desk-order";
import { loadServer } from "./load";

export type TalkName = { kind: "intake"; service: string }
  | { kind: "adjust" | "scene"; job: string }
  | { kind: "concept"; job: string; order: string };

export function talkName(talk: string): TalkName {
  const [kind, job = "", order = ""] = talk.split(":");
  if (kind === "adjust" || kind === "scene") return { kind, job };
  if (kind === "concept") return { kind, job, order };
  return { kind: "intake", service: talk };
}

/** The signed-in person who wrote, for the order's own gates. */
const seatOf = (client: string, by: string): Seat => ({ session: "",
  client, reader: "client",
  signer: { userId: by, name: "Client", role: "client-owner" } });

async function turns(client: string, talk: string): Promise<DeskTurn[]> {
  const n = talkName(talk);
  if (n.kind === "intake") {
    return recordTurns(client, n.service);
  }
  const s = (await kit()).ports.store;
  if (n.kind === "scene") {
    return (await marketingSceneStateStore(s).get(client, n.job))
      ?.turns ?? [];
  }
  const g = await s.get(client, n.kind === "adjust" ? "adjust-chat"
    : "concept-chat", n.job);
  return g.ok ? g.record.turns : [];
}

type Files = { name: string; ref: string }[];

/** Drops the copies kept at once. A file is stored under its own bytes,
 * so where the chat's copy is the same file, it stays. */
async function drop(k: HostKit, client: string, talk: string,
  files: Files) {
  const g = await k.ports.store.get(client, "intake-chat",
    marketingChatKey(client, talk as MarketingIntakeService));
  const held = new Set(g.ok ? g.record.uploads.map((u) => u.ref) : []);
  for (const f of files) {
    if (!held.has(f.ref)) await k.ports.files.remove(client, f.ref);
  }
}

/** The files kept at once are read back for the chat, which keeps its
 * own copy; the first copy then goes. */
async function upload(client: string, talk: string, text: string,
  files: Files, step: (s: Step) => void,
  wanted: Wanted): Promise<DeskSaid> {
  const k: HostKit = await kit();
  const read = [];
  for (const f of files) {
    const r = await k.ports.files.read(client, f.ref);
    if (!r.ok) return { ok: false, code: "upload-refused",
      message: `${f.name} is not kept any more` };
    read.push({ name: f.name, bytes: r.bytes });
  }
  const said = await runChat({ kind: "upload", client, text,
    files: read, service: talk }, step, wanted);
  // a silent seat: the chat already holds its own copy of each
  if (said.ok || said.code === "upload-refused" || silent(said.code)) {
    await drop(k, client, talk, files);
  }
  return said;
}

/** Runs one act of an intake chat and says where a file that waited was
 * found to hold a secret. */
async function reading(client: string, talk: string,
  act: () => Promise<DeskSaid>): Promise<DeskSaid> {
  const uploads = async () => {
    const g = await (await kit()).ports.store.get(client, "intake-chat",
      marketingChatKey(client, talk as MarketingIntakeService));
    return g.ok ? g.record.uploads : [];
  };
  const waited = new Set((await uploads()).filter((u) => u.waiting)
    .map((u) => u.ref));
  const said = await act();
  const found = waited.size > 0 && (await uploads()).some((u) =>
    waited.has(u.ref) && u.summary === MARKETING_UPLOAD_SECRET);
  return found ? { ...said, secret: true } : said;
}

export async function deskEngine(): Promise<DeskEngine> {
  const marks = await loadServer<typeof import("./chat-desk-marks")>(
    "chat-desk-marks.ts");
  return {
    turns,
    start: (client, talk, order, step, wanted) => runChat({ kind: "start",
      client, order, service: talk }, step, wanted),
    reply: async (client, talk, text, step, by, wanted) => {
      if (tooLong(text, "chat")) return { ok: false, code: "too-long",
        message: "shorten the words and send them again" };
      const n = talkName(talk);
      return n.kind === "intake"
        ? reading(client, talk, () => runChat({ kind: "reply", client,
          text, service: talk }, step, wanted))
        : orderChat(guardedKit(await kit(), wanted), seatOf(client, by),
          n, text, false);
    },
    resume: async (client, talk, step, by, wanted, words) => {
      const n = talkName(talk);
      if (n.kind === "intake") {
        return reading(client, talk, () => runChat({ kind: "resume",
          client, service: talk }, step, wanted));
      }
      const last = (await turns(client, talk)).filter((t) =>
        t.from === "client").at(-1);
      return orderChat(guardedKit(await kit(), wanted),
        seatOf(client, by), n, words ?? last?.text ?? "", true);
    },
    upload: (client, talk, text, files, step, wanted) => reading(client,
      talk, () => upload(client, talk, text, files, step, wanted)),
    stored: async (client, talk, ids) => {
      const n = talkName(talk);
      await marks.markStored(client, n.kind === "intake" ? undefined
        : n.job, ids);
    },
    answered: async (client, talk) => talkName(talk).kind === "intake"
      ? answeredIn(client, talk)
      // the order chats' turns are read whole, marks and all
      : (await turns(client, talk) as (DeskTurn & { answers?: string[] })[])
        .flatMap((t) => t.answers ?? []),
    oneByOne: marks.onHold,
  };
}
