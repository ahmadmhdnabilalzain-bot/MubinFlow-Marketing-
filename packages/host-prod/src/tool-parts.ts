// What the tools of the newer parts reach, made real: the brand kit,
// the senders of email and WhatsApp (consent read from the Store's
// people port), the finishing runner with its jobs in the database,
// and the page speed test. A part that is off stays unset, and the
// tool answers "not connected" for it.
import type {
  FinishRunner, MarketingPorts,
} from "@payroll/marketing/marketing";
import { finishRunner } from "@payroll/marketing-finish";
import type { PgHost, SqlRunner } from "@payroll/marketing-host-pg";
import type { HostConfig } from "./config";
import type { HostClock } from "./clock";
import { layoutOver } from "./picture-layout";
import { brandKitPart } from "./kit-part";
import { chainPart, type ChainDeps } from "./chain-part";
import type { PartBook } from "./parts";
import { messagesPart } from "./messages-part";
import { pgKeyValue } from "./kv";
import type { QueueDeps } from "./queue";
import type { Vendors } from "./vendors";

type D = { finishing?: { python?: string | undefined;
  runner?: FinishRunner }; chain?: ChainDeps; time: HostClock };

export function toolParts(config: HostConfig, d: D, db: SqlRunner,
  ports: MarketingPorts, pg: PgHost, vendors: Vendors, parts: PartBook):
NonNullable<QueueDeps["tools"]> {
  const at = d.time.iso;
  return {
    parts: { brandKit: brandKitPart(ports.store, ports.files, at),
      messages: messagesPart({ ports, vendors, config,
        worker: pg.capabilities.worker }) },
    // the jobs are the queue's: `buildQueue` joins them to this runner
    finish: { runner: d.finishing?.runner ?? finishRunner({
      files: ports.files, layout: layoutOver(ports),
      ...(d.finishing?.python ? { python: d.finishing.python } : {}) }) },
    chain: chainPart(config, parts, d.chain && !d.chain.log
      ? { ...d.chain, log: pgKeyValue(db, "publishing-log", d.time.iso) }
      : d.chain, ports, d.time.ms),
    firstShot: vendors.firstShot,
    ...(vendors.speed ? { speed: vendors.speed as never } : {}),
  };
}
