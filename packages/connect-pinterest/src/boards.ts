// Boards, from the create-board and list-boards pages (read
// 2026-12-10): list the account's boards a page at a time (the page
// takes `bookmark` and `page_size` of 1 to 250), and create one with
// a name, a description and a privacy of PUBLIC, PROTECTED or SECRET.
// Ad-only boards are not offered. The pages state no length limit for
// a name or description; the 200 and 500 here are this connector's
// own bounds, not Pinterest's.
import { marketingIsPlainText, marketingOk, marketingRefuse } from
  "@payroll/marketing/marketing";
import { send, isBookmark, isId, type Ans } from "./call";
import type { PinCtx } from "./ctx";
import { once, sendOnce } from "./ledger";
import { openSession } from "./session";

const bad = (m: string) => marketingRefuse("invalid-input", m);
const PRIVACY = ["PUBLIC", "PROTECTED", "SECRET"];
const LIST_PRIVACY = [...PRIVACY, "ALL", "PUBLIC_AND_SECRET"];
const text = (v: unknown, max: number) => typeof v === "string"
  && [...v].length <= max && marketingIsPlainText(v);

export type Board = { id: string; name: string; privacy?: string;
  pinCount?: number };

/** One page of the account's boards, and where the next begins. */
export async function listBoards(ctx: PinCtx, client: string, i: {
  privacy?: unknown; bookmark?: unknown; pageSize?: unknown } = {}):
  Ans<{ boards: Board[]; next?: string }> {
  const q: Record<string, string | number> = {};
  if (i.privacy !== undefined) {
    if (!LIST_PRIVACY.includes(String(i.privacy))) return bad("privacy");
    q.privacy = String(i.privacy);
  }
  if (i.bookmark !== undefined) {
    if (!isBookmark(i.bookmark)) return bad("bookmark");
    q.bookmark = i.bookmark;
  }
  if (i.pageSize !== undefined) {
    const n = Number(i.pageSize);
    if (!Number.isInteger(n) || n < 1 || n > 250) return bad("pageSize "
      + "is 1 to 250");
    q.page_size = n;
  }
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  const r = await send(ctx, { client }, o.session.user,
    { method: "GET", path: "boards", query: q });
  if (!r.ok) return r;
  const items = Array.isArray(r.json.items) ? r.json.items : [];
  const boards = items.filter((b: any) => isId(b?.id)
    && typeof b.name === "string").map((b: any): Board => ({ id: b.id,
    name: b.name.slice(0, 200), ...(typeof b.privacy === "string"
      ? { privacy: b.privacy } : {}),
    ...(Number.isInteger(b.pin_count) ? { pinCount: b.pin_count } : {}) }));
  return marketingOk({ boards, ...(isBookmark(r.json.bookmark)
    ? { next: r.json.bookmark } : {}) });
}

/** Creates a board; acts once for the key. */
export async function createBoard(ctx: PinCtx, client: string, i: {
  idempotencyKey: string; board: { name?: unknown;
    description?: unknown; privacy?: unknown } }): Ans<object> {
  const b = i.board ?? {};
  if (!text(b.name, 200) || !(b.name as string).trim()) {
    return bad("a board needs a plain name of at most 200 characters");
  }
  if (b.description !== undefined && !text(b.description, 500)) {
    return bad("description: plain, at most 500 characters");
  }
  if (b.privacy !== undefined && !PRIVACY.includes(String(b.privacy))) {
    return bad("privacy is PUBLIC, PROTECTED or SECRET");
  }
  const o = await openSession(ctx, client);
  if (!o.ok) return o;
  return once(ctx, client, i.idempotencyKey, "createBoard", i, async (st) => {
    const r = await sendOnce(st, "board", "Pinterest said:", () => send(ctx,
      { client }, o.session.user, { method: "POST", path: "boards",
        json: { name: b.name,
          ...(b.description ? { description: b.description } : {}),
          ...(b.privacy ? { privacy: b.privacy } : {}) } }));
    if (!r.ok) return r;
    return isId(r.json.id) ? marketingOk({ boardId: r.json.id })
      : marketingRefuse("platform-error", "Pinterest's answer carried "
        + "an identifier that is not safe to use");
  });
}
