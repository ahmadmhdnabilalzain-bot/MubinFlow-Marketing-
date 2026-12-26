// What the desk drives: each of a client's chats, by the talk's name.
// "website" or a service id is the intake chat; "adjust:<job>",
// "scene:<job>" and "concept:<job>:<order>" are the order's own chats.
// The page checks who may write before a word is kept.
import { tooLong } from "@payroll/marketing-client-api/limits";
import { marketingSceneStateStore } from "@payroll/marketing/marketing";
import { answeredIn, runChat, viewChat } from "./chat";
import type {
  DeskEngine, DeskSaid, DeskTurn, Step, Wanted,
} from "./chat-desk";
import { guardedKit } from "./chat-desk-guard";
import { kit } from "./host";
import type { HostKit } from "./kit";
import type { Seat } from "./seat";
import { orderChat } from "./chat-desk-order";
import { chatFolder, clientFolders }
  from "../../../../tools/lib/chat-folder.mjs";
import { markSent } from "../../../../tools/lib/chat-settle.mjs";
import { loopConfig, reviewHeld }
  from "../../../../tools/lib/gen-loop-config.mjs";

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
    return (await viewChat(client, n.service))?.turns ?? [];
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
  if (said.ok || said.code === "upload-refused") {
    for (const f of files) await k.ports.files.remove(client, f.ref);
  }
  return said;
}

/** The folders this talk's chat files in: the job's for an order chat,
 * else the client's intake folders. */
async function stored(client: string, talk: string, ids: string[]) {
  const root = process.env["MF_JOBS_ROOT"];
  if (!root) return;
  const n = talkName(talk);
  const dirs = n.kind === "intake" ? clientFolders(root, client)
    : [chatFolder({ root, job: n.job })];
  for (const dir of dirs) if (dir) await markSent(dir, ids);
}

export function deskEngine(): DeskEngine {
  return {
    turns,
    start: (client, talk, order, step, wanted) => runChat({ kind: "start",
      client, order, service: talk }, step, wanted),
    reply: async (client, talk, text, step, by, wanted) => {
      if (tooLong(text, "chat")) return { ok: false, code: "too-long",
        message: "shorten the words and send them again" };
      const n = talkName(talk);
      return n.kind === "intake"
        ? runChat({ kind: "reply", client, text, service: talk }, step,
          wanted)
        : orderChat(guardedKit(await kit(), wanted), seatOf(client, by),
          n, text, false);
    },
    resume: async (client, talk, step, by, wanted, words) => {
      const n = talkName(talk);
      if (n.kind === "intake") {
        return runChat({ kind: "resume", client, service: talk }, step,
          wanted);
      }
      const last = (await turns(client, talk)).filter((t) =>
        t.from === "client").at(-1);
      return orderChat(guardedKit(await kit(), wanted),
        seatOf(client, by), n, words ?? last?.text ?? "", true);
    },
    upload,
    stored,
    answered: async (client, talk) => talkName(talk).kind === "intake"
      ? answeredIn(client, talk)
      // the order chats' turns are read whole, marks and all
      : (await turns(client, talk) as (DeskTurn & { answers?: string[] })[])
        .flatMap((t) => t.answers ?? []),
    oneByOne: () => reviewHeld(loopConfig()),
  };
}
