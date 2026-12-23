// Recorded connectors for the three networks (tests), and the live
// ones, which refuse until switched on. No call leaves the machine.
import type {
  Connector, LogEntry, LogSink, Network, PostStatus, ScheduleAnswer,
  ScheduleRequest,
} from "./types";

const HOME: Record<Network, string> = {
  instagram: "https://www.instagram.com/reel/",
  tiktok: "https://www.tiktok.com/@nursery.nook/video/",
  youtube: "https://www.youtube.com/shorts/" };

/** The network's own rules, as the recorded adapter enforces them. */
function refuses(r: ScheduleRequest): string | undefined {
  const still = r.kind === "carousel" || r.kind === "picture";
  if (r.network === "instagram" && still && !r.altText) {
    return "instagram: a picture post needs alt text";
  }
  if (r.network === "youtube" && !r.title) return "youtube: no title";
  if (r.network === "youtube" && !r.coverFingerprint) {
    return "youtube: no thumbnail";
  }
  return undefined;
}

export interface Recorded extends Connector {
  /** What was sent, in order. */
  sent: ScheduleRequest[];
  /** The network says the post is public, at this address. */
  publish(scheduledId: string, at: string): void;
}

export function recordedConnector(network: Network): Recorded {
  const sent: ScheduleRequest[] = [];
  const keys = new Map<string, string>();
  const live = new Map<string, PostStatus>();
  return { network, sent,
    async schedule(r): Promise<ScheduleAnswer> {
      const bad = refuses(r);
      if (bad) return { ok: false, reason: bad };
      const had = keys.get(r.key);
      if (had) return { ok: true, scheduledId: had };
      sent.push(r);
      const id = `rec-${network}-${sent.length}`;
      keys.set(r.key, id);
      live.set(id, { state: "scheduled" });
      return { ok: true, scheduledId: id };
    },
    async status(id) { return live.get(id) ?? { state: "failed" }; },
    publish(id, at) {
      live.set(id, { state: "published", publishedAt: at,
        address: `${HOME[network]}${id.replace("rec-", "")}/` });
    } };
}

export interface LiveOptions {
  /** Off unless true. */
  enabled?: boolean;
  send?: (r: ScheduleRequest) => Promise<ScheduleAnswer>;
  read?: (id: string) => Promise<PostStatus>;
}

/** The live connector: refuses everything while it is off. */
export function liveConnector(network: Network, o: LiveOptions = {}):
Connector {
  const on = o.enabled === true && o.send && o.read;
  return { network,
    async schedule(r) {
      return on ? o.send!(r) : { ok: false,
        reason: `live posting to ${network} is off` };
    },
    async status(id) {
      return on ? o.read!(id) : { state: "failed" };
    } };
}

/** A log held in memory, for tests and for a dry run. `rows` is the
 * latest entry of each client's piece; every post is kept beside it. */
export function memoryLog(): LogSink & { rows: Map<string, LogEntry> } {
  const rows = new Map<string, LogEntry>();
  const all = new Map<string, LogEntry>();
  const key = (...parts: string[]) => JSON.stringify(parts);
  return { rows,
    async find(c, p, period, network) {
      return all.get(key(c, p, period, network));
    },
    async write(e) {
      rows.set(`${e.client}:${e.pieceId}`, e);
      all.set(key(e.client, e.pieceId, e.period, e.network), e);
    } };
}
