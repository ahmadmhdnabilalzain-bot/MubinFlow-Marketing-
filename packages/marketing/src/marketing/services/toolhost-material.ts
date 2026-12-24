// The one road by which a picture becomes the order's material: from a
// walk, a store page, a recording or an upload. It records source, date,
// permission and what it shows. A yes is only the client's own words,
// found in the client's side of the intake chat.
import { readFileSync } from "node:fs";
import { marketingFileLimit, marketingOk } from "../ports";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

const squash = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

/** Whether the client said these words in the intake chat. */
export async function marketingClientSaid(env: MarketingToolEnv,
  words: string): Promise<boolean> {
  const c = await env.ports.store.get(env.run.client, "intake-chat",
    env.run.client);
  const want = squash(words);
  return c.ok && want.length >= 4 && c.record.turns.some((t) =>
    t.from === "client" && squash(t.text).includes(want));
}

export const NO_YES = "the client's yes is needed: ask the client, then "
  + "quote their own words from the chat in `clientYes`";

/** The permission line, or null when a claimed yes is not in the chat. */
export async function marketingPermission(env: MarketingToolEnv,
  clientYes: string | undefined, standing: string): Promise<string | null> {
  if (clientYes === undefined) return `client: ${standing}`;
  return await marketingClientSaid(env, clientYes)
    ? `client: ${clientYes}` : null;
}

export type MarketingPictureIn = {
  file: string; name: string; shows: string; source: string;
  from: "walk" | "store" | "video" | "upload"; permission: string;
  width: number; height: number; covered: string[];
  product: string | undefined;
};

/** Keeps the picture as the client's file and records it by name. */
export async function marketingFilePicture(env: MarketingToolEnv,
  p: MarketingPictureIn): Promise<MarketingToolAnswer> {
  const bytes = readFileSync(p.file);
  if (bytes.length > marketingFileLimit("evidence")) {
    return marketingToolNo("bad-input", "the picture is too large to keep");
  }
  const now = await env.ports.clock.now();
  if (!now.ok) return marketingToolNo("facts-unreadable", "no clock");
  const put = await env.ports.files.put(env.run.client, {
    purpose: "evidence", bytes: new Uint8Array(bytes), extension: "png" });
  if (!put.ok) return marketingToolNo("store-failed", put.message);
  const record = { client: env.run.client, name: p.name, ref: put.ref,
    from: p.from, source: p.source, date: now.instant,
    permission: p.permission, shows: p.shows, width: p.width,
    height: p.height, covered: p.covered, product: p.product ?? null };
  // the same name again is a re-take: it replaces the earlier picture
  const old = await env.ports.store.get(env.run.client, "web-material",
    p.name);
  const kept = old.ok
    ? await env.ports.store.replace(env.run.client, "web-material", record,
      old.version)
    : await env.ports.store.create(env.run.client, "web-material", record);
  if (!kept.ok) return marketingToolNo("store-failed", kept.message);
  // `picture` shows the filer what was filed, to check the covers
  return marketingOk({ output: { status: "filed", name: p.name,
    picture: put.ref,
    ref: put.ref, from: p.from, permission: p.permission,
    covered: p.covered, size: `${p.width}x${p.height}` } });
}
