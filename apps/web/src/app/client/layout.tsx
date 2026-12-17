import { Shell } from "../../components/shell";
import { DesktopNav, TabBar } from "../../components/client/tabs";
import { requireClientPerson } from "../../server/seat";

export default async function ClientLayout({ children }:
  { children: React.ReactNode }) {
  const seat = await requireClientPerson();
  return <Shell seat={seat} home="/client"
    nav={<DesktopNav />}>
    {children}
    <TabBar />
  </Shell>;
}
