// Live search: the model's own web search tool, asked through the
// key `MARKETING_CLAUDE_API_KEY`. Off without a key. The tool's type
// string is the one the metered session uses; the live proof must
// confirm it.
import type { SearchHit, SearchProvider } from "./types";
import { gatedFetch } from "../../../tools/lib/usage.mjs";
import { SONNET }
  from "../../../tools/lib/claude-pair.mjs";

export const OFF = "live adapter is off: no key is stored";
export const API_URL = "https://api.anthropic.com/v1/messages";
export const API_VERSION = "2026-10-21";

export type Post = (r: { url: string; headers: Record<string, string>;
  body: string }) => Promise<{ status: number; body: string }>;

const fetchPost: Post = async (r) => {
  const x = await gatedFetch(r.url, { method: "POST", headers: r.headers,
    body: r.body });
  return { status: x.status, body: await x.text() };
};

type Block = { type?: string; content?: unknown };
type Row = { url?: string; title?: string };

/** The result rows of every web search block of a reply. */
export function hitsOf(reply: string): SearchHit[] {
  const j = JSON.parse(reply) as { content?: Block[] };
  const out: SearchHit[] = [];
  for (const b of j.content ?? []) {
    if (b.type !== "web_search_tool_result" || !Array.isArray(b.content)) {
      continue;
    }
    for (const r of b.content as Row[]) {
      if (typeof r.url === "string") out.push({ url: r.url,
        title: r.title ?? "", snippet: "" });
    }
  }
  return out;
}

export function liveSearch(key: string | undefined,
  o: { model?: string; post?: Post } = {}): SearchProvider {
  return { search: async (query) => {
    if (!key) throw new Error(OFF);
    const r = await (o.post ?? fetchPost)({ url: API_URL, headers: {
      "x-api-key": key, "anthropic-version": API_VERSION,
      "content-type": "application/json" },
    body: JSON.stringify({ model: o.model ?? SONNET,
      max_tokens: 1000, tools: [{ type: "web_search_20260318",
        name: "web_search", max_uses: 1 }],
      messages: [{ role: "user", content: `Search the web for: ${query}`
        + ". Do not answer; only search." }] }) });
    if (r.status !== 200) throw new Error(`search failed: ${r.status}`);
    return hitsOf(r.body);
  } };
}
