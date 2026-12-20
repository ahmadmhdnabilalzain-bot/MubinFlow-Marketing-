// The one door from facts to a dataset: a subject, its filters.
import { agents, health, quality, rules, standing }
  from "./build-ops";
import { costs } from "./build-costs";
import { support } from "./build-support";
import { client, clients, order, orders, overview } from "./build-core";
import type { Facts } from "./facts";
import { NEEDS_ID, type Dataset, type Filters, type Subject }
  from "./model";
import { scoped } from "./scope";

/** The dataset of a subject over the facts in scope; null when the
 * subject names a client or order that does not exist. */
export function datasetFor(facts: Facts, subject: Subject,
  f: Filters = {}): Dataset | null {
  const x = scoped(facts, f);
  if (NEEDS_ID.includes(subject) && !f.id) return null;
  switch (subject) {
    case "overview": return overview(x);
    case "clients": return clients(x);
    case "client": return client(facts, f.id!);
    case "orders": return orders(x);
    case "order": return order(facts, f.id!);
    case "health": return health(x);
    case "costs": return costs(x);
    case "support": return support(x);
    case "quality": return quality(x);
    case "standing": return standing(x);
    case "agents": return agents(x);
    case "rules": return rules(x);
  }
}
