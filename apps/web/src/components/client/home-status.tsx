import { getTranslations } from "next-intl/server";
import Link from "next/link";
import { ArrowRight, Bell, CheckCircle2, CircleHelp } from "lucide-react";
import { Button, Card } from "../app";

/** The home banner. It reads the same two counts as the tiles under
 * it: "something waits" only for what "What waits for me" counts, and
 * open questions under their own name. `docs`: the website documents
 * wait for this client's one approval; that comes first. */
export async function HomeStatus({ waiting, openQuestions, docs = null }:
  { waiting: number; openQuestions: number;
    docs?: { title: string; action: string } | null }) {
  const a = await getTranslations("app.home");
  const q = await getTranslations("me.questions");
  const state = docs || waiting > 0 ? "needs"
    : openQuestions > 0 ? "ask" : "clear";
  const view = {
    needs: { Icon: Bell, title: docs?.title ?? a("needsTitle"),
      lead: a("needsLead"), go: docs
        ? { href: "/client/documents", label: docs.action }
        : { href: "/client/waiting", label: a("needsAction") } },
    ask: { Icon: CircleHelp, title: q("title"), lead: q("lead"),
      go: { href: "/client/questions", label: q("open") } },
    clear: { Icon: CheckCircle2, title: a("clearTitle"),
      lead: a("clearLead"), go: null },
  }[state];
  return <Card className="mt-5 flex flex-col gap-4 sm:flex-row
    sm:items-center sm:justify-between" data-testid="home-status"
  data-state={state}>
    <div className="flex min-w-0 items-start gap-3.5">
      <span aria-hidden className={"grid size-10 shrink-0 place-items-center "
        + "rounded-full " + (view.go ? "bg-app-warn-wash text-app-warn"
          : "bg-app-ok-wash text-app-ok")}>
        <view.Icon size={20} strokeWidth={1.75} /></span>
      <div className="min-w-0">
        <h2 className="app-t-h3">{view.title}</h2>
        <p className="app-t-small mt-0.5">{view.lead}</p>
      </div>
    </div>
    {view.go ? <Button asChild className="w-full shrink-0 sm:w-auto">
      <Link href={view.go.href}>{view.go.label}
        <ArrowRight size={16} aria-hidden className="app-dir" /></Link>
    </Button> : null}
  </Card>;
}
