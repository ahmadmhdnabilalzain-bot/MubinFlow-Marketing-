// What the tools of the newer parts reach through: one port for the
// brand kit's package and one for the senders of email and WhatsApp.
// The host gives the real ones; the scripted ones here act as a
// package would, and act once for a key. Replies, ads and the hour
// use the ports every host has (Connector, Store).
import { createHash } from "node:crypto";
import { marketingOk, marketingRefuse, type MarketingAnswer }
  from "../ports";

/** Why a part refused. `kit-refused` carries the package's reasons. */
export type MarketingPartCode = "not-connected" | "kit-refused"
  | "send-refused" | "failed";
type R<T extends object> = Promise<MarketingAnswer<T, MarketingPartCode>>;

/** One file of a kit: where it is and what it holds, by hash. */
export type MarketingKitFile = { path: string; bytes: number;
  sha256: string };

/** The brand kit's package: builds, checks and keeps the files. */
export interface MarketingBrandKitPart {
  /** Builds the kit of an identity decision and keeps its files, once
   * for a key. A refusal gives every reason the package found. */
  build(client: string, input: { key: string; identity: unknown }): R<{
    files: MarketingKitFile[]; manifest: string; checks: string[];
    replayed: boolean }>;
}

/** One send to people who gave consent. */
export type MarketingSendRequest = { key: string;
  channel: "email" | "whatsapp"; campaign: string; audience: string[];
  subject?: string; template?: string; body: string };

/** Email and WhatsApp behind one door. The sender keeps the one-time
 * claim by `key`: a second call answers as the first, `replayed`. */
export interface MarketingMessagePart {
  send(client: string, request: MarketingSendRequest): R<{
    sent: number; unknown: number; replayed: boolean }>;
}

/** The parts a host gives the tool host; unset ones are not connected. */
export type MarketingToolParts = {
  brandKit?: MarketingBrandKitPart; messages?: MarketingMessagePart };

const none = () => marketingRefuse("not-connected" as const,
  "this part is not connected in this version");

/** A brand kit part that is not connected. */
export const marketingBrandKitOff = (): MarketingBrandKitPart =>
  ({ build: async () => none() });
/** A sender that is not connected. */
export const marketingMessagesOff = (): MarketingMessagePart =>
  ({ send: async () => none() });

/** A scripted kit: files named from the identity, once for a key. */
export function marketingBrandKitScripted(): MarketingBrandKitPart & {
  calls: number } {
  const done = new Map<string, unknown>();
  const part = { calls: 0,
    build: async (client: string, i: { key: string; identity: unknown }) => {
      part.calls += 1;
      const id = `${client}/${i.key}`;
      const had = done.get(id);
      const hash = (s: string) => createHash("sha256").update(s)
        .digest("hex");
      const files = ["manifest.json", "logo.svg", "colours.json"]
        .map((path) => ({ path, bytes: 100,
          sha256: hash(JSON.stringify([path, i.identity])) }));
      if (!done.has(id)) done.set(id, files);
      return marketingOk({ files: (had ?? files) as MarketingKitFile[],
        manifest: "manifest.json", checks: ["contrast", "clear-space"],
        replayed: had !== undefined });
    } };
  return part;
}

/** A scripted sender: records each request, once for a key. */
export function marketingMessagesScripted(): MarketingMessagePart & {
  log: MarketingSendRequest[] } {
  const done = new Set<string>();
  const part = { log: [] as MarketingSendRequest[],
    send: async (client: string, r: MarketingSendRequest) => {
      const id = `${client}/${r.key}`;
      const replayed = done.has(id);
      if (!replayed) { done.add(id); part.log.push(r); }
      return marketingOk({ sent: r.audience.length, unknown: 0, replayed });
    } };
  return part;
}
