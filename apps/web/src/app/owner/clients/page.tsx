import { OwnerPage } from "../../../components/owner/page";
import { ownerData, type Q } from "../../../server/owner/page";

export default async function Page({ searchParams }:
  { searchParams: Promise<Q> }) {
  const x = await ownerData("clients", searchParams);
  return <OwnerPage x={x} subject="clients" action="/owner/clients" filters />;
}
