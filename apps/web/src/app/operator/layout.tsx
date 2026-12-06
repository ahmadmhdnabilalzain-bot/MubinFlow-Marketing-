import { Shell } from "../../components/shell";
import { requireOperator } from "../../server/seat";

export default async function OperatorLayout({ children }:
  { children: React.ReactNode }) {
  const seat = await requireOperator();
  return <Shell seat={seat} home="/operator" wide>{children}</Shell>;
}
