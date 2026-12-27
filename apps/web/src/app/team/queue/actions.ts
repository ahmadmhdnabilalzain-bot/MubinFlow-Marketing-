"use server";
// A team member takes a matter, gives it back or marks it done. The
// answer goes back to the page as a code.
import { redirect } from "next/navigation";
import { requireTeam } from "../../../server/team/access";
import { answerFilm } from "../../../server/team/film-answer";
import { keepTyped } from "../../../server/team/film-typed";
import { buyNewTake } from "../../../server/team/lost-takes";
import { teamMove, teamRetryLaunch, type Move }
  from "../../../server/team/queue";

const MOVES: readonly string[] = ["take", "give-back", "done"];

export async function move(f: FormData) {
  const seat = await requireTeam();
  const id = String(f.get("id") ?? "");
  const what = String(f.get("move") ?? "");
  const r = MOVES.includes(what) ? await teamMove(seat, id,
    what as Move, String(f.get("note") ?? ""), undefined,
    String(f.get("at") ?? ""))
    : { ok: false as const, code: "failed" };
  const to = f.get("from") === "item"
    ? `/team/queue/item?id=${encodeURIComponent(id)}&` : "/team/queue?";
  redirect(r.ok ? `${to}r=ok` : `${to}e=${r.code}`);
}

export async function retryLaunch(f: FormData) {
  const seat = await requireTeam();
  const id = String(f.get("id") ?? "");
  const done = await teamRetryLaunch(seat, String(f.get("client") ?? ""),
    String(f.get("order") ?? ""));
  redirect(`/team/queue/item?id=${encodeURIComponent(id)}&${
    done ? "r=ok" : "e=failed"}`);
}

export async function film(f: FormData) {
  const seat = await requireTeam();
  const at = (k: string) => String(f.get(k) ?? "");
  const done = await answerFilm(seat, { id: at("id"), client: at("client"),
    action: at("action"), version: Number(at("version")), file: at("file"),
    press: at("press"), words: at("words") });
  // a refused press keeps the line
  if (done !== "ok") await keepTyped({ id: at("id"), words: at("words") });
  redirect(`/team/queue?${done === "ok" ? "r=ok" : `e=${
    done === "no-words" ? "film-no-words" : done}`}`);
}

export async function release(f: FormData) {
  const seat = await requireTeam();
  const done = await buyNewTake(seat, String(f.get("client") ?? ""),
    String(f.get("subject") ?? ""), Number(f.get("round") ?? 0));
  redirect(`/team/queue?${done === "allowed" ? "r=ok"
    : done === "closed" ? "e=month-closed" : "e=failed"}`);
}
