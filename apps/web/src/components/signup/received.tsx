/** Money is here and work waits: the one sentence kept with the
 * payment, the same on every screen. */
export function Received({ why }: { why: string }) {
  return <p role="status" data-testid="received" lang="en" dir="ltr"
    className="rounded-xl bg-wash px-4 py-3 text-sm">{why}</p>;
}
