// The order these stand-ins make for sold posts only: delivery counts the
// mix sold against what was made (LEDGER 5dj).
import type { SocialOrderPorts } from
  "../../../packages/worker-service/src";

export function asSold(ports: SocialOrderPorts, posts: number):
SocialOrderPorts {
  return { ...ports, facts: async (c, o) => ({
    ...await ports.facts(c, o), perPeriod: { static: posts } }) };
}
