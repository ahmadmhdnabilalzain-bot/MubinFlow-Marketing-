import { OwnerPage } from "../../components/owner/page";
import { Notices } from "../../components/team/notices";
import { ownerData, screenLang, type Q } from "../../server/owner/page";
import { teamNotices } from "../../server/team/notices";

export default async function Overview({ searchParams }:
  { searchParams: Promise<Q> }) {
  const x = await ownerData("overview", searchParams);
  const [notices, lang] = [await teamNotices(), await screenLang()];
  return <>
    <Notices all={notices} lang={lang} />
    <OwnerPage x={x} subject="overview" action="/owner" filters />
  </>;
}
