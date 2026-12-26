// Types of tools/lib/website-order-port.mjs, for the TypeScript that
// uses it: the port is the worker service's own interface.
import type {
  OrderState, WebsiteOrderPorts,
} from "../../packages/worker-service/src/types";
import type { PickSource } from "./pick-lock.mjs";

export function stateOf(order: unknown, orderFile?: string,
  floorReady?: boolean): OrderState;
export function jobNumberOf(file: string, id: string): string;
export function websiteOrderPort(client: string,
  files: Record<string, string>, flow: unknown, dry?: boolean,
  makers?: unknown, picks?: PickSource | null): WebsiteOrderPorts;
