"use server";
// The acts of the client's intake chat. Each goes through the chat
// service with the signed-in person's own client, so the gates of the
// service hold here; the answer comes back as a note in the address.
import { redirect } from "next/navigation";
import { withoutBase } from "../../../lib/base-path";
import { runChat } from "../../../server/chat";
import { postStart } from "../../../server/chat-desk-post";
import { actOn } from "../../../server/social-view";
import { threadSay } from "../../../server/data/mine-thread";
import { requireClientPerson } from "../../../server/seat";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

/** The service of the chat a form belongs to (LEDGER 5di, 4rk): the
 * website's when the form names none. */
const svc = (f: FormData) => {
  const s = text(f, "service");
  return s && s !== "website" ? { service: s } : {};
};

function back(said: { ok: boolean; code?: string | undefined;
  message?: string },
  f?: FormData): never {
  const u = new URL("/client/chat", "http://x");
  const s = f ? text(f, "service") : "";
  if (s && s !== "website") u.searchParams.set("service", s);
  if (said.ok) u.searchParams.set("r", "ok");
  else {
    u.searchParams.set("e", said.code ?? "other");
    // the service's own reason stays out of the address: the client
    // reads only the plain line of the code
  }
  redirect(withoutBase(u.pathname) + u.search);
}

/** The first turn: it runs behind, the page shows the waiting. */
export async function startChat(f: FormData) {
  const seat = await requireClientPerson();
  const r = await postStart(seat, text(f, "service") || "website",
    text(f, "order"));
  back(r.ok ? { ok: true } : { ok: false, code: r.code }, f);
}

const yes = (seat: { signer: { userId: string } }, f: FormData) => ({
  by: seat.signer.userId,
  ...(text(f, "seen") ? { seen: text(f, "seen") } : {}) });

/** The client types the confirming word on the deliverable list. */
export async function confirmChat(f: FormData) {
  const seat = await requireClientPerson();
  back(await runChat({ kind: "confirm", client: seat.client,
<<<<<<< HEAD
    text: text(f, "text"), shown: text(f, "list") || undefined,
    ...svc(f) }), f);
||||||| merged common ancestors
    text: text(f, "text"), ...svc(f) }), f);
=======
    text: text(f, "text"), ...yes(seat, f), ...svc(f) }), f);
>>>>>>> origin/claude/w-fourth-join
}

/** One click: the client approves the list above. */
export async function approveChat(f: FormData) {
  const seat = await requireClientPerson();
  back(await runChat({ kind: "approve", client: seat.client,
<<<<<<< HEAD
    shown: text(f, "list") || undefined, ...svc(f) }), f);
||||||| merged common ancestors
    ...svc(f) }), f);
=======
    ...yes(seat, f), ...svc(f) }), f);
>>>>>>> origin/claude/w-fourth-join
}

export async function handOverChat(f: FormData) {
  const seat = await requireClientPerson();
  back(await runChat({ kind: "hand-over", client: seat.client,
    ...svc(f) }), f);
}

/** A reply from the thread, to the chat that takes it now. */
export async function sendThread(f: FormData) {
  const seat = await requireClientPerson();
  const said = text(f, "chat");
<<<<<<< HEAD
  const chat = said === "adjust" || said === "facts"
    || said === "readback" || said === "order" ? said : "intake";
||||||| merged common ancestors
  const chat = said === "adjust" || said === "facts"
    || said === "readback" ? said : "intake";
=======
  const chat = said === "adjust" || said === "facts" ? said : "intake";
>>>>>>> origin/claude/w-fourth-join
  const job = text(f, "job");
  const r = await threadSay(seat, seat.client, { chat,
    ...(job ? { job } : {}) }, text(f, "text"),
  text(f, "service") || "website");
  back(r.ok ? { ok: true } : { ok: false, code: r.code,
    message: r.message }, f);
}

/** The client approves a post of a content order, or asks its change. */
async function onPiece(f: FormData, a: Parameters<typeof actOn>[4]) {
  const seat = await requireClientPerson();
  const order = text(f, "order"), piece = text(f, "piece");
  const r = await actOn(seat, seat.client, order, piece, a);
  const u = new URL("/client/chat", "http://x");
  if (r.ok) u.searchParams.set("r", "ok"); else {
    u.searchParams.set("e", r.code);
  }
  u.searchParams.set("piece", `${order}/${piece}`);
  redirect(withoutBase(u.pathname) + u.search);
}

export const approvePiece = async (f: FormData) =>
  onPiece(f, { kind: "approve" });
export const commentPiece = async (f: FormData) =>
  onPiece(f, { kind: "comment", text: text(f, "text") });
