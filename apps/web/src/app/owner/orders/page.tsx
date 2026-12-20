import { OwnerPage } from "../../../components/owner/page";
import { ownerData, type Q } from "../../../server/owner/page";

export default async function Page({ searchParams }:
  { searchParams: Promise<Q> }) {
  const x = await ownerData("orders", searchParams);
  return <OwnerPage x={x} subject="orders" action="/owner/orders" filters />;
}
