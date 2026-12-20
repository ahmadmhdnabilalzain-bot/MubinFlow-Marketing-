// The payment door: the one seam through which money moves. The shop
// pays into the CLIENT's own merchant account and never ours: before a
// door is opened its account must be the one on the client's policy,
// from the client's own form. The hosted page is the door's, so no card
// number reaches this package. A real merchant account waits (LEDGER
// 4uo); until then a recorded stand-in answers (LEDGER 4sm).
import { fail, ok, type Merchant, type Order, type Result } from "./types";

export type DoorRequest = {
  orderId: string;
  /** Whole fils of AED, the order total. */
  amountFils: number;
  currency: "AED";
  /** The client's account the money goes to. */
  payee: string;
  /** Shown on the buyer's statement: the client's own name. */
  descriptor: string;
  returnUrl: string;
};
export type DoorSession = { ref: string; url: string };
export type DoorStatus = "paid" | "unpaid" | "failed";

export type PayDoor = {
  /** The account this door pays into, as the door reports it. */
  account(): string;
  begin(req: DoorRequest): Promise<DoorSession>;
  status(ref: string): Promise<DoorStatus>;
  refund(ref: string, amountFils: number): Promise<boolean>;
};

/** The door must belong to the client; refuses ours or a stranger's. */
export function checkDoor(door: PayDoor, merchant: Merchant): Result<true> {
  if (merchant.ownedBy !== "client" || !merchant.accountRef) {
    return fail("no-client-account", "the client has no merchant account");
  }
  if (door.account() !== merchant.accountRef) {
    return fail("not-client-account",
      "the payment door is not the client's own account");
  }
  return ok(true);
}

/** Opens the hosted payment page for an order. */
export async function openPayment(
  door: PayDoor, merchant: Merchant, order: Order, returnUrl: string,
): Promise<Result<DoorSession>> {
  const good = checkDoor(door, merchant);
  if (!good.ok) return good;
  if (order.state !== "awaiting-payment") {
    return fail("not-payable", `order is ${order.state}`);
  }
  try {
    const session = await door.begin({
      orderId: order.id, amountFils: order.totalFils, currency: "AED",
      payee: merchant.accountRef, descriptor: merchant.legalName,
      returnUrl,
    });
    return ok(session);
  } catch {
    return fail("door-down", "the payment page could not be opened");
  }
}
