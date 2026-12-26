// The one road by which a picture becomes the order's material: from a
// walk, a store page, a recording or an upload. It records source, date,
// permission and what it shows. Whether it may be is decided at the door
// (`toolhost-picture-door.ts`).
import { readFileSync } from "node:fs";
import { marketingFileLimit, marketingOk } from "../ports";
import {
  marketingToolNo, type MarketingToolAnswer, type MarketingToolEnv,
} from "./toolhost-types";

const squash = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

/** Whether the client typed this (the address of its listing). */
export async function marketingClientSaid(env: MarketingToolEnv,
  words: string): Promise<boolean> {
  const c = await env.ports.store.get(env.run.client, "intake-chat",
    env.run.client);
  const want = squash(words);
  return c.ok && want.length >= 4 && c.record.turns.some((t) =>
    t.from === "client" && squash(t.text).includes(want));
}

export type MarketingPictureIn = {
  file: string; name: string; shows: string; source: string;
  from: "walk" | "store" | "video" | "upload"; permission: string;
  width: number; height: number; covered: string[];
  product: string | undefined;
  /** The print of the bytes the door judged, and the yes it rested on. */
  print: string; consent?: string | undefined;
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
    height: p.height, covered: p.covered, product: p.product ?? null,
    print: p.print, ...(p.consent ? { consent: p.consent } : {}) };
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
