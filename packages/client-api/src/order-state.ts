// The one answer to "where does this order stand, and what does the
// client do next". The home, the orders page, the job page, the
// messages and the client API all ask this, so they cannot disagree.
// Pure: it reads only the facts it is given and writes no words.

/** The four steps the order bar and the API know. */
export type OrderStageName = "received" | "in-progress" | "delivered"
  | "closed";

export type OrderNowCode = "payment-due" | "payment-failed"
  | "received" | "in-progress" | "approval-due" | "question-due"
  | "delivered" | "closed" | "refunded" | "answers-due";

/** The one thing the client can do now, or null when we hold it. */
export type OrderNext = "pay" | "approve" | "answer" | null;

export type OrderFacts = {
  /** The order record's payment state; "refunded" once returned. */
  payment: string;
  /** The order's job number, once work has a job. */
  job: string | null;
  /** Kinds in the job's history ("delivered", "closed", ...). */
  kinds?: Iterable<string>;
  /** Payments off: no page speaks of paying (LEDGER 4qq). */
  paymentsOn?: boolean;
  /** False when the checkout would refuse a payment now (the brief is
   * not confirmed, or no price is set). */
  payable?: boolean;
  /** Unpaid, and the client still owes answers before paying (5dp). */
  answersDue?: boolean;
  /** Something of this order waits for the client's approval. */
  approvalDue?: boolean;
  /** A question of this order waits for the client's answer. */
  questionDue?: boolean;
};

export type OrderNow = { code: OrderNowCode; stage: OrderStageName;
  next: OrderNext };

const at = (code: OrderNowCode, stage: OrderStageName,
  next: OrderNext = null): OrderNow => ({ code, stage, next });

/** Unpaid work has not started: the stage stays "received" even when a
 * job record exists, and nothing is asked that cannot be done. */
function unpaid(f: OrderFacts): OrderNow | null {
  if (f.payment !== "paid" && f.payment !== "refunded"
    && f.paymentsOn !== false && f.answersDue) {
    return at("answers-due", "received", "answer");
  }
  if (f.payment !== "paid" && f.payment !== "refunded"
    && (f.paymentsOn === false || f.payable === false)) {
    return at("received", "received");
  }
  if (f.payment === "awaiting-payment") {
    return at("payment-due", "received", "pay");
  }
  return f.payment === "payment-failed"
    ? at("payment-failed", "received", "pay") : null;
}

export function orderNow(f: OrderFacts): OrderNow {
  const kinds = new Set(f.kinds ?? []);
  if (f.payment === "refunded") return at("refunded", "closed");
  if (kinds.has("closed")) return at("closed", "closed");
  if (kinds.has("delivered")) return at("delivered", "delivered");
  const owed = unpaid(f);
  if (owed) return owed;
  const stage = f.job ? "in-progress" : "received";
  if (f.approvalDue) return at("approval-due", stage, "approve");
  if (f.questionDue) return at("question-due", stage, "answer");
  return at(stage, stage);
}

/** Where the next action is taken; null when there is none. */
export function orderNextHref(n: OrderNow, client: string,
  job: string | null): string | null {
  if (n.next === "pay") return `/checkout/${client}`;
  if (n.next === "answer") return "/client/chat";
  if (n.next !== "approve") return null;
  return job ? `/client/job/${job}` : "/client/waiting";
}
