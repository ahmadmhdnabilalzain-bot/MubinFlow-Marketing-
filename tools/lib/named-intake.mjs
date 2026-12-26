// The signed intake an order names is the client's own words. One that
// cannot be read is said aloud: it never reads as "they answered nothing".
/** Throws where `order` names a chat intake; else returns, for a caller
 * that has nothing to read there. */
export function mustRead(order, why) {
  if (order?.intake?.kind !== 'chat' || !order.intake.file) return;
  throw Object.assign(new Error(`unreadable: the intake ${order.intake.file} `
    + `the order names cannot be read from ${process.cwd()} (${
      why?.code ?? why?.message ?? why})`), { unprepared: true });
}
