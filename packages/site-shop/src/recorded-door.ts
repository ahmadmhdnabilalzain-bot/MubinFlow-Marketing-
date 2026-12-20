// The recorded payment door (LEDGER 4sm): a stand-in with fixed answers
// that keeps a log of every call, so a run and a test can show what the
// shop asked and where the money was told to go. No real account, no
// network. A real merchant account waits for the owner (LEDGER 4uo).
import type {
  DoorRequest, DoorSession, DoorStatus, PayDoor,
} from "./payment";

export type RecordedCall =
  | { call: "begin"; req: DoorRequest }
  | { call: "status"; ref: string }
  | { call: "refund"; ref: string; amountFils: number };

export type RecordedDoor = PayDoor & {
  calls: RecordedCall[];
  /** Test control: what the buyer did on the hosted page. */
  settle(ref: string, status: DoorStatus): void;
};

export function recordedDoor(accountRef: string): RecordedDoor {
  const calls: RecordedCall[] = [];
  const states = new Map<string, DoorStatus>();
  let n = 0;
  return {
    calls,
    account: () => accountRef,
    async begin(req): Promise<DoorSession> {
      calls.push({ call: "begin", req });
      const ref = `rec_${++n}`;
      states.set(ref, "unpaid");
      return { ref, url: `https://pay.recorded.invalid/${ref}` };
    },
    async status(ref) {
      calls.push({ call: "status", ref });
      return states.get(ref) ?? "failed";
    },
    async refund(ref, amountFils) {
      calls.push({ call: "refund", ref, amountFils });
      return states.has(ref);
    },
    settle: (ref, s) => { states.set(ref, s); },
  };
}
