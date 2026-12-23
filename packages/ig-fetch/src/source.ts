// A PostSource for a public handle, signed out. One request at a time,
// paced per host. A wall is returned as a typed result, never worked
// around: no log-in, no made-up account, no changed address.
import type { PostPage, PostSource } from "@payroll/marketing-ig-study";
import { Pacer, type PacerOptions } from "./pace";
import { parseMedia } from "./parse";
import { detectWall, isSlowDown } from "./wall";
import { isHandle } from "./names";
import { liveTransport } from "./transport";
import type {
  HttpRequest, HttpResponse, PageResult, PostDetail, Transport,
} from "./types";

const HOST = "https://www.instagram.com";
// The posts-tab query the web app sends (see Instaloader 4.16.1).
const DOC_ID = "29104886249145907";

export interface SourceOptions extends PacerOptions {
  transport?: Transport;
  /** Live requests stay off unless this is true. */
  enabled?: boolean;
}

export class WalledError extends Error {
  constructor(readonly result: PageResult) {
    super(`stopped: ${JSON.stringify(result)}`);
  }
}

export interface DetailPage extends PostPage { posts: PostDetail[] }

export interface InstagramSource extends PostSource {
  page(handle: string, cursor: string | null): Promise<DetailPage>;
  pageResult(handle: string, cursor: string | null): Promise<PageResult>;
}

export function instagramSource(o: SourceOptions = {}): InstagramSource {
  const pacer = new Pacer(o);
  const transport = o.transport ?? liveTransport(o.enabled === true);
  const hostOf = (u: string) => new URL(u).host;

  /** One request: paced, retried with doubling waits on a slow-down. */
  async function send(r: HttpRequest): Promise<HttpResponse | string> {
    for (let attempt = 0; attempt <= pacer.maxTries; attempt++) {
      await pacer.turn(hostOf(r.url));
      const res = await transport.request(r);
      if (!isSlowDown(res)) return res;
      if (attempt === pacer.maxTries) break;
      await pacer.wait(pacer.backoffMs(attempt + 1));
    }
    return `asked to slow down; gave up after ${pacer.maxTries + 1} tries`;
  }

  async function pageResult(handle: string, cursor: string | null):
  Promise<PageResult> {
    if (!isHandle(handle)) return gaveUp("not an Instagram user name");
    if (cursor === null) {
      const first = await send({ method: "GET",
        url: `${HOST}/${handle.toLowerCase()}/` });
      if (typeof first === "string") return gaveUp(first);
      const w = detectWall(first);
      if (w) return w;
      if (first.status === 404) return { status: "not-found" };
    }
    const vars = { data: { count: 12 }, first: 12, username: handle,
      ...(cursor ? { after: cursor } : {}) };
    const res = await send({ method: "POST",
      url: `${HOST}/api/graphql`,
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ doc_id: DOC_ID,
        variables: JSON.stringify(vars) }).toString() });
    if (typeof res === "string") return gaveUp(res);
    const w = detectWall(res);
    if (w) return w;
    return readPage(res);
  }

  return { pageResult,
    async page(handle, cursor): Promise<DetailPage> {
      const r = await pageResult(handle, cursor);
      if (r.status !== "ok") throw new WalledError(r);
      return { posts: r.posts, next: r.next };
    } };
}

const gaveUp = (reason: string): PageResult =>
  ({ status: "gave-up", reason });

function readPage(res: HttpResponse): PageResult {
  let body: any; // eslint-disable-line
  try { body = JSON.parse(res.text); } catch {
    return gaveUp(`answer was not JSON (status ${res.status})`);
  }
  const conn = body?.data?.xdt_api__v1__feed__user_timeline_graphql_connection;
  if (!conn) return gaveUp("answer had no timeline connection");
  const posts = (conn.edges ?? [])
    .map((e: any) => parseMedia(e?.node ?? {})) // eslint-disable-line
    .filter((p: PostDetail | null): p is PostDetail => p !== null);
  const info = conn.page_info ?? {};
  const next = info.has_next_page && info.end_cursor
    ? String(info.end_cursor) : null;
  return { status: "ok", posts, next };
}
