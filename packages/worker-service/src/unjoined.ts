// The readers of figures, until the store of daily figures and the
// platforms' readers are joined: each says "not connected", which the
// jobs keep as a state of its own and never as a failure to report.
import type { JobPorts } from "./types";

const none = { ok: false as const, code: "not-connected" as const,
  message: "the readers of platform figures are not joined yet" };

export function unjoinedJobs(): JobPorts {
  return {
    platforms: async () => [], readDay: async () => none,
    posts: async () => [], readPost: async () => none,
    startTrendWatch: async () => none, refreshRivals: async () => none,
  };
}
