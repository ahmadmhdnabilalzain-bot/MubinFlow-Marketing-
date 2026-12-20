import { OwnerPage } from "../../../../components/owner/page";
import { ownerData, type Q } from "../../../../server/owner/page";

export default async function One({ params, searchParams }: {
  params: Promise<{ client: string }>; searchParams: Promise<Q> }) {
  const { client } = await params;
  const x = await ownerData("client", searchParams,
    decodeURIComponent(client));
  return <OwnerPage x={x} subject="client" id={x.f.id}
    action={`/owner/clients/${client}`} />;
}
