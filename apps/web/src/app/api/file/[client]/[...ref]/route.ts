import { NextResponse } from "next/server";
import { fileAllowed, readFile } from "../../../../../server/files";
import { currentSeat } from "../../../../../server/seat";

/** A kept file (a picture, a frame), if the seat may open it. */
export async function GET(_: Request, ctx: { params: Promise<
  { client: string; ref: string[] }> }) {
  const seat = await currentSeat();
  if (!seat) return new NextResponse("sign in", { status: 401 });
  const { client, ref } = await ctx.params;
  const key = ref.join("/");
  if (!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$/.test(client)
    || ref.some((x) => x === ".." || x === "." || x === "")) {
    return new NextResponse("not found", { status: 404 });
  }
  if (!(await fileAllowed(seat, client, key))) {
    return new NextResponse("not allowed", { status: 403 });
  }
  const f = await readFile(client, key);
  if (!f) return new NextResponse("not found", { status: 404 });
  return new NextResponse(new Uint8Array(f.bytes), { headers: {
    "Content-Type": f.type, "Cache-Control": "private, max-age=60",
    "X-Content-Type-Options": "nosniff" } });
}
