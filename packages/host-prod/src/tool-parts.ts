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
import { messagesPart } from "./messages-part";
import type { QueueDeps } from "./queue";
import type { Vendors } from "./vendors";

type D = { finishing?: { python?: string | undefined;
  runner?: FinishRunner }; time: HostClock };

export function toolParts(config: HostConfig, d: D, db: SqlRunner,
  ports: MarketingPorts, pg: PgHost, vendors: Vendors):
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
    firstShot: vendors.firstShot,
    ...(vendors.speed ? { speed: vendors.speed as never } : {}),
  };
}
