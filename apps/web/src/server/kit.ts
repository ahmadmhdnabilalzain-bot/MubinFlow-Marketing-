// What a host gives the application: the ports, a way to sign a person
// in, the people a development form may offer, and the agents' notes
// that live beside the records. A host on disk and (later) a host on a
// database each make one.
import type {
  MarketingCapabilities, MarketingChanges, MarketingIntake,
  MarketingPorts,
  MarketingQueue, MarketingSetup, MarketingSwitches,
} from "@payroll/marketing/marketing";
import type { MarketingSigner } from "@payroll/contract";
import type { ProdHost } from "@payroll/marketing-host-prod";
import type { ServiceRecords } from "@payroll/marketing-worker-service";
import type { ConnectDriver } from "./connect";

/** What one tool call of an agent's run left. */
export type ToolNote = {
  at: string; name: string; accepted: boolean; refusal?: string;
  ms: number; images: string[];
  /** A look at a page: its number and the pictures it kept. */
  look?: number; pictures?: string[];
};

/** One attempt at a task, as the host kept it. */
export type RunNote = {
  attempt: number; model: string; startedAt: string; endedAt?: string;
  state: string; reason: string; turns: number; seconds: number;
  costMicros: number; packFilesRead: string[]; tools: ToolNote[];
};

/** A person the development form lists. */
export type DevPerson = {
  key: string; signer: MarketingSigner; client: string | null;
};

/** The product's services, made over the host's ports. */
export type Services = {
  queue: MarketingQueue; switches: MarketingSwitches;
  /** The client's set-up steps and the intake (part W2). */
  setup: MarketingSetup; intake: MarketingIntake;
  /** A piece or a document sent back with a comment. */
  changes: MarketingChanges;
};

export type HostKit = {
  ports: MarketingPorts;
  /** The two capabilities the sign-up service holds: it issues
   * invoice numbers (billing) and opens the payment secrets. */
  capabilities: Pick<MarketingCapabilities, "billing" | "adapter"
  | "link" | "run">;
  services: Services;
  /** Development only: opens a session for a person. */
  signIn(p: DevPerson): { ok: true; session: string }
  | { ok: false; message: string };
  signOut(session: string): void;
  people(): DevPerson[];
  /** The client's sign-in with a platform. */
  connect: ConnectDriver;
  /** The notes of the attempts at one task. */
  notes(client: string, task: string): RunNote[];
  /** The production host, when that is the host: its report of every
   * part, its alerts and its vendors (the payment provider). */
  prod?: ProdHost;
  /** The receiver of client sites' forms (production host). */
  forms?: (req: Request, site: string, form: string) => Promise<Response>;
  /** Where the worker service keeps its records, when it is not the
   * run folder (the production host: its database). */
  records?: ServiceRecords;
  close(): Promise<void>;
};
