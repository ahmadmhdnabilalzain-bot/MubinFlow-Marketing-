// Two switches (LEDGER 4qp, 4qq). Off in production unless set to "1";
// on elsewhere unless set to "0", so development and the tests that
// cover that code keep working. MARKETING_OPERATOR_UI opens /operator;
// MARKETING_PAYMENTS opens checkout, invoices, the pay call-back and
// every price and pay control. The code behind both stays in place.
type Env = Record<string, string | undefined>;

const on = (v: string | undefined, env: Env) =>
  v === "1" ? true : v === "0" ? false : env.NODE_ENV !== "production";

export const operatorUi = (env: Env = process.env) =>
  on(env.MARKETING_OPERATOR_UI, env);
export const paymentsOn = (env: Env = process.env) =>
  on(env.MARKETING_PAYMENTS, env);

const under = (p: string, root: string) =>
  p === root || p.startsWith(root + "/");

/** True when the address belongs to a switched-off part: 404. */
export function switchedOff(pathname: string, env: Env = process.env) {
  if (!operatorUi(env) && under(pathname, "/operator")) return true;
  return !paymentsOn(env) && (under(pathname, "/checkout")
    || under(pathname, "/invoices") || under(pathname, "/api/pay"));
}
