import type { Post } from "@payroll/marketing-ig-study";

/** A post with what the downloader can read beyond ig-study's Post. */
export interface PostDetail extends Post {
  url: string; // the post address
  coverUrl: string | null;
  music: { title: string; artist: string } | "original audio" | null;
  durationS: number | null;
  width: number | null;
  height: number | null;
  location: string | null;
  hashtags: string[];
  pinned: boolean;
}

export interface HttpRequest {
  method: "GET" | "POST";
  url: string;
  headers?: Record<string, string>;
  body?: string;
}
export interface HttpResponse {
  status: number;
  headers: Record<string, string>;
  text: string;
}
/** All JSON and page requests go through here (recorded in tests). */
export interface Transport { request(r: HttpRequest): Promise<HttpResponse> }

export interface ByteResponse {
  status: number;
  body: AsyncIterable<Uint8Array>;
}
/** Media downloads go through here (recorded in tests). */
export interface Downloader { get(url: string): Promise<ByteResponse> }

/** What was seen when the site asked for a sign-in or a check. */
export interface Walled {
  status: "walled";
  seen: string;
  httpStatus: number;
}
export interface GaveUp { status: "gave-up"; reason: string }
export interface NotFound { status: "not-found" }
export interface PageOk {
  status: "ok";
  posts: PostDetail[];
  next: string | null;
}
export type PageResult = PageOk | Walled | GaveUp | NotFound;
