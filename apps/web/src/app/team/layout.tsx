import type { Metadata } from "next";
import { Shell } from "../../components/shell";
import { requireTeam } from "../../server/team/access";

export const metadata: Metadata = { title: "Team",
  robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function TeamLayout({ children }:
  { children: React.ReactNode }) {
  const seat = await requireTeam();
  return <Shell kit seat={seat} home="/team/queue"><div
    className="app-scope mx-auto max-w-3xl px-4 pb-24 pt-6 md:px-8">
    {children}</div></Shell>;
}
