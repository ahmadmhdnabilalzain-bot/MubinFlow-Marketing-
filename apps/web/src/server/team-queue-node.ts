// The part of the team's queue that reads the worker service's records:
// loaded as Node loads it (never bundled), by team/queue.ts. It holds
// no seat: the seat checks stay in team/queue.ts.
export { serviceRecords } from "./social-view-node";
export { socialFiles } from "@payroll/marketing-host-prod/social-files";
export {
  finishItem, giveBack, listQueue, queueDetail, releaseItem, sayOnItem,
  takeItem,
} from "@payroll/marketing-host-prod/team-queue";
