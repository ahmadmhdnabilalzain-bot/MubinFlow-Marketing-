import { OwnerPage } from "../../../components/owner/page";
import { ownerData, type Q } from "../../../server/owner/page";

export default async function Page({ searchParams }:
  { searchParams: Promise<Q> }) {
  const x = await ownerData("standing", searchParams);
  return <OwnerPage x={x} subject="standing"
    action="/owner/standing" filters />;
}
