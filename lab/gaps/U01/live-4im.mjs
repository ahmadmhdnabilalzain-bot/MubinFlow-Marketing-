// Live run of the real sign-up flow and gate on the in-memory host.
import { world, signedUp } from "../../../packages/signup/tests/kit.ts";
import { maySpend } from "../../../packages/signup/src/index.ts";
const w = world();
const { client, order } = await signedUp(w);
const show = async (l) => console.log(l, JSON.stringify(
  await maySpend(w.book, client, order.month)));
await show("signed up, unpaid:");
await w.book.saveOrder({ ...order, markedBy: "operator-1" });
await show("mark on unpaid order:");
await w.flow.markPaid(client, order.id, "operator-1");
await show("operator marks paid:");
