// The clock's jobs as the real service runs them: the figures are read
// through the host's own store and connector. The trend watch and the
// study of the rivals stay with their own units, "not connected" until
// they join.
import { figuresJobs } from "./figures-jobs";
import { unjoinedJobs } from "./unjoined";
import type { JobPorts, ServiceHost } from "./types";

/** The jobs over a host: figures joined, the rest as they were. */
export function joinedJobs(host: ServiceHost): JobPorts {
  const { store, clock, connector } = host.ports;
  const figures = figuresJobs({ store,
    read: (client, input) => connector.read(client, input),
    now: async () => {
      const t = await clock.now();
      if (!t.ok) throw new Error("the clock is down");
      return t.instant;
    } });
  return { ...unjoinedJobs(), ...figures };
}
