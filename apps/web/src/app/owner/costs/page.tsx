import { OwnerPage } from "../../../components/owner/page";
import { ownerData, type Q } from "../../../server/owner/page";

export default async function Page({ searchParams }:
  { searchParams: Promise<Q> }) {
  const x = await ownerData("costs", searchParams);
  return <OwnerPage x={x} subject="costs"
    action="/owner/costs" filters agents />;
}
