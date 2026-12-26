// The content package of a social order, named by its form. It sets the
// price, so the open page closes first, and a paid or held order keeps
// the package its money bought.
import type { FlowDeps } from "./flow";
import { closePages } from "./close-page";
import { refuse, type R } from "./result";

export async function stampPackage(d: FlowDeps, client: string,
  id: string, pkg: 1 | 2):
Promise<R<object, "payment-page-open" | "already-paid">> {
  const o = await d.book.order(client, id);
  if (!o || o.service !== "organic-social" || o.package === pkg) {
    return { ok: true };
  }
  if ((o.state === "paid" || o.held) && o.package !== undefined) {
    return refuse("already-paid", `You have paid for package ${o.package}`
      + ": your form was not saved. Choose that package.");
  }
  const shut = await closePages(d, client, o.service);
  if (!shut.ok) return shut;
  // a page made while the last one closed was made at the old price
  let open = false;
  await d.book.amend(client, id, (now) => {
    open = now.session !== undefined && now.state !== "paid" && !now.held;
    return open ? {} : { package: pkg };
  });
  return open ? refuse("payment-page-open", "Your order changed. Try "
    + "again.") : { ok: true };
}
