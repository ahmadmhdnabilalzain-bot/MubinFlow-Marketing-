// The client's comments as the social order meets them (LEDGER 4zh):
// filed first, read by the reading agent, and answered in the same
// place. A reading that fails is tried again on a later tick, and never
// holds up the change the client asked for.
import { plainProblems, queueClientMessage } from "./client-messages";
import type { JobEnv } from "./jobs";
import type { Ctx } from "./social-order-ctx";
import { socialLine, type Words } from "./social-order-lines";
import type {
  ClientAct, CommentRead, SocialOrderPorts, SocialRecord,
} from "./social-order-types";

/** The lines of one reading; a line with words a client may not read
 * is left out, never sent. */
export function replyLines(read: CommentRead): Words[] {
  return read.answers.flatMap((r) => {
    try {
      const w = socialLine(r.id, r.vars);
      return plainProblems(w.en).length ? [] : [w];
    } catch { return []; }
  });
}

/** Keeps the answers beside the piece they answer, and sends them. */
async function send(e: JobEnv, client: string, at: string,
  read: CommentRead, rec?: SocialRecord) {
  const { order, piece, id } = read.row;
  const lines = replyLines(read);
  const p = rec?.pieces.find((x) => x.id === piece);
  if (p && lines.length) p.answers = [...p.answers ?? [], ...lines].slice(-6);
  for (const [n, w] of lines.entries()) {
    await queueClientMessage(e, { client, at, kind: "stage",
      key: `comment/${order}/${id}/${n}`, ...w,
      link: "/client/learnt" });
  }
}

/** Files the client's own words and reads what is unread. The answer is
 * for this comment; undefined when it could not be read yet. */
export async function noted(c: Ctx, a: ClientAct, piece: string,
  words: string): Promise<CommentRead | undefined> {
  const port = c.p.comments;
  if (!port) return undefined;
  await port.file({ client: c.client, id: a.id, words, at: a.at, piece,
    order: c.order, service: "social" });
  let mine: CommentRead | undefined;
  for (const read of await port.readAll(c.client)) {
    const here = read.row.order === c.order ? c.rec : undefined;
    await send(c.e, c.client, c.at, read, here);
    if (read.row.id === a.id) mine = read;
  }
  return mine;
}

/** Comments of any service still unread: a retry, or a website's. */
export async function readLeftOver(e: JobEnv,
  p: Pick<SocialOrderPorts, "comments">,
  client: string, at: string) {
  for (const read of await p.comments?.readAll(client) ?? []) {
    await send(e, client, at, read);
  }
}
