import { OwnerPage } from "../../../components/owner/page";
import { ownerData, type Q } from "../../../server/owner/page";

export default async function Page({ searchParams }:
  { searchParams: Promise<Q> }) {
  const x = await ownerData("agents", searchParams);
  return <OwnerPage x={x} subject="agents"
    action="/owner/agents" filters agents />;
}
