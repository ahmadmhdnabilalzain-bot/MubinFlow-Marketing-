import { OwnerPage } from "../../components/owner/page";
import { ownerData, type Q } from "../../server/owner/page";

export default async function Overview({ searchParams }:
  { searchParams: Promise<Q> }) {
  const x = await ownerData("overview", searchParams);
  return <OwnerPage x={x} subject="overview" action="/owner" filters />;
}
