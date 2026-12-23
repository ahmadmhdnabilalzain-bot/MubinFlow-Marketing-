import Link from "next/link";
import { OwnerPage } from "../../../components/owner/page";
import { ownerData, type Q } from "../../../server/owner/page";
import { say } from "../../../owner/model";
import { UI } from "../../../owner/ui-words";

export default async function Page({ searchParams }:
  { searchParams: Promise<Q> }) {
  const x = await ownerData("support", searchParams);
  // a plain link to the owner's desk: the dashboard itself writes nothing
  return <><p className="app-t-body mb-4"><Link href="/decide/support"
    className="app-focus underline underline-offset-4"
    data-testid="decide-link">{say(UI.decideLink, x.lang)}</Link></p>
  <OwnerPage x={x} subject="support" action="/owner/support" filters /></>;
}
