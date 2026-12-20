import { OwnerPage } from "../../../../components/owner/page";
import { ownerData, type Q } from "../../../../server/owner/page";

export default async function One({ params, searchParams }: {
  params: Promise<{ order: string }>; searchParams: Promise<Q> }) {
  const { order } = await params;
  const x = await ownerData("order", searchParams,
    decodeURIComponent(order));
  return <OwnerPage x={x} subject="order" id={x.f.id}
    action={`/owner/orders/${order}`} />;
}
