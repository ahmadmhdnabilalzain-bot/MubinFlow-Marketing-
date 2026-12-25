// The light question the chat page asks while open: what stands in
// this talk. A signed-out asker is told so, and the typed words stay.
import { NextResponse } from "next/server";
import { talkDoor } from "../../../server/chat-desk-post";
import { talkName } from "../../../server/chat-desk-engine";
import { desk } from "../../../server/chat-desk-host";
import { currentSeat } from "../../../server/seat";

export const dynamic = "force-dynamic";

const PRIVATE = { "Cache-Control": "private, no-store" };

export async function GET(req: Request) {
  const seat = await currentSeat();
  if (!seat?.client) {
    return NextResponse.json({ code: "signed-out" },
      { status: 401, headers: PRIVATE });
  }
  const talk = new URL(req.url).searchParams.get("talk") ?? "website";
  const client = seat.client;
  const door = await talkDoor({ ...seat, client }, talkName(talk), false);
  if (!door.ok) {
    return NextResponse.json(door, { status: 403, headers: PRIVATE });
  }
  const view = await (await desk()).view(client, talk);
  return NextResponse.json(view, { headers: PRIVATE });
}
