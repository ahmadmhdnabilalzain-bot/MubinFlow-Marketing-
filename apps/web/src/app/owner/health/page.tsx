import { OwnerPage } from "../../../components/owner/page";
import { ServiceNotes } from "../../../components/owner/service-notes";
import { ownerNotes } from "../../../server/data/owner-notes";
import { ownerData, type Q } from "../../../server/owner/page";

export default async function Page({ searchParams }:
  { searchParams: Promise<Q> }) {
  const x = await ownerData("health", searchParams);
  return <><OwnerPage x={x} subject="health" action="/owner/health" />
    <ServiceNotes notes={await ownerNotes()} /></>;
}
