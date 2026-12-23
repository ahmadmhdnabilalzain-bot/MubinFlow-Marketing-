import { Lessons } from "../../../components/owner/lessons";
import { OwnerPage } from "../../../components/owner/page";
import { ownerData, type Q } from "../../../server/owner/page";
import { lessonsToMend } from "../../../server/social-view";

export default async function Page({ searchParams }:
  { searchParams: Promise<Q> }) {
  // ownerData answers only the owner; the lessons are read after it
  const x = await ownerData("quality", searchParams);
  return <><OwnerPage x={x} subject="quality" action="/owner/quality" filters />
    <Lessons rows={await lessonsToMend()} /></>;
}
