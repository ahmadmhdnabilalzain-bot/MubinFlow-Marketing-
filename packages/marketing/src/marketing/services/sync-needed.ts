// Which files something still needs: a file never goes while a post is
// not yet public, a piece is approved or scheduled, or a stored action
// that has not been carried out would use it.
import type { MarketingMediaAsset, MarketingPost } from "@payroll/contract";
import type { MarketingSyncPorts } from "./sync-types";

const OPEN = ["stored", "held", "leased", "awaiting-holder"];
const WAITING = ["draft", "ready", "scheduled", "publishing"];

/** What a sweep reads once. */
export type MarketingLibraryFacts = {
  assets: { record: MarketingMediaAsset; version: number }[];
  posts: Map<string, MarketingPost>;
  needs: { id: string; refs: string[] }[];
  intake: string[]; all: string[];
};

const refsOfAsset = (a: MarketingMediaAsset) => [
  ...(a.master ? [a.master] : []), ...a.destinations.map((d) => d.file),
  ...(a.preview ? [a.preview.file] : [])];

/** Reads the library's facts; null when a read fails (fail closed). */
export async function syncLibraryFacts(
  p: MarketingSyncPorts, client: string,
): Promise<MarketingLibraryFacts | null> {
  const [assets, posts, actions, audiences, intake] = await Promise.all([
    p.store.list(client, "media-asset"), p.store.list(client, "post"),
    p.store.list(client, "action"), p.store.list(client, "audience-spec"),
    p.store.get(client, "intake", client)]);
  if (!assets.ok || !posts.ok || !actions.ok || !audiences.ok) return null;
  const byId = new Map(posts.records.map((r) => [r.record.id, r.record]));
  const lists = new Map(audiences.records.map((r) =>
    [r.record.id, r.record.listFile ? [r.record.listFile] : []]));
  const needs: { id: string; refs: string[] }[] = [];
  for (const { record: a } of assets.records) {
    if (a.state === "approved" || a.state === "scheduled") {
      needs.push({ id: a.id, refs: refsOfAsset(a) });
    }
  }
  for (const post of byId.values()) {
    if (WAITING.includes(post.state)) {
      needs.push({ id: post.id, refs: post.media });
    }
  }
  for (const { record: a } of actions.records) {
    if (!OPEN.includes(a.state)) continue;
    const refs = byId.get(a.payload.ref)?.media ?? lists.get(a.payload.ref);
    needs.push({ id: a.id, refs: refs ?? [] });
  }
  const files = intake.ok ? intake.record.files.map((f) => f.ref) : [];
  return { assets: assets.records, posts: byId, needs, intake: files,
    all: [...byId.values()].flatMap((x) => x.media) };
}

/** The files needed by anything but the asset `own`. */
export function syncNeededBy(f: MarketingLibraryFacts, own?: string):
  Set<string> {
  return new Set(f.needs.filter((n) => n.id !== own)
    .flatMap((n) => n.refs));
}
