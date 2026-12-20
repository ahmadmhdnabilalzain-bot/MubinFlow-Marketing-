import { notFound } from "next/navigation";
import { paymentsOn } from "../../server/flags";

/** Payment is switched off: nothing under here is reachable. */
export default function Layout({ children }:
  { children: React.ReactNode }) {
  if (!paymentsOn()) notFound();
  return children;
}
