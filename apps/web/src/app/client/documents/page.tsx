import { Finishing } from "../../../components/client/finishing";
import { kit } from "../../../server/host";
import { websiteWaits } from "../../../server/talk-shut";
import { getLocale } from "next-intl/server";
import { FileText } from "lucide-react";
import { Button, Card, EmptyState, Field, Input, Status }
  from "../../../components/app";
import { docLine, DocWords }
  from "../../../components/client/doc-words";
import { SiteDocument }
  from "../../../components/client/site-documents";
import { mayApprove, siteDocsOf } from "../../../server/client-docs";
import { requireClientPerson } from "../../../server/seat";
import { approveDocuments, changeDocument } from "./actions";

export const dynamic = "force-dynamic";

const ERRORS = ["wrong-word", "changed", "no-note", "not-ready"];

/** The website brief, the Arabic brand sheet and the site copy, approved
 * together with the client's confirming word. */
export default async function Documents({ searchParams }: {
  searchParams: Promise<Record<string, string | undefined>> }) {
  const seat = await requireClientPerson();
  const q = await searchParams;
  const locale = (await getLocale()) === "ar" ? "ar" : "en";
  const v = await siteDocsOf(seat, seat.client);
  const owner = await mayApprove(seat, seat.client);
  const error = ERRORS.find((e) => e === q["e"]);
  const done = q["r"] === "approved" || q["r"] === "sent" ? q["r"] : null;
  const waiting = v?.docs.filter((d) => d.state === "waiting") ?? [];
  return <div className={"app-scope rise mx-auto max-w-5xl px-4 pb-24 "
    + "pt-6 md:px-8"}>
    <h1 className="app-t-h1"><DocWords id="title" locale={locale} /></h1>
    <p className="app-t-lead mt-1">
      <DocWords id="lead" locale={locale} /></p>
    {error ? <p role="alert" className="app-t-small mt-3 text-app-bad">
      <DocWords id={`err-${error}`} locale={locale} /></p> : null}
    {done ? <div role="status" className="mt-3"><Status tone="ok">
      <DocWords id={`done-${done}`} locale={locale} /></Status></div> : null}
    {!v && await websiteWaits((await kit()).ports.store, seat.client)
      ? <Finishing /> : null}
    {!v ? <EmptyState className="mt-6" icon={<FileText size={20} />}
      title={docLine("none-title", locale).text}
      body={docLine("none", locale).text} /> : <div
      className="mt-6 grid gap-4">
      {v.docs.map((d) => <SiteDocument key={d.artifact} doc={d}
        locale={locale} {...owner
          ? { action: changeDocument.bind(null, d.artifact) } : {}} />)}
      {waiting.length > 0 ? <Card>
        {!owner ? <p className="app-t-body">
          <DocWords id="owner-only" locale={locale} /></p>
          : !v.canApprove ? <p className="app-t-body">
            <DocWords id="wait-all" locale={locale} /></p>
            : <form action={approveDocuments} className="grid gap-3">
              {waiting.map((d) => <input key={d.artifact} type="hidden"
                name={`token:${d.artifact}`} value={d.token} />)}
              <Field id="word" label={docLine("word", locale).text}>
                <Input name="word" required maxLength={80}
                  autoComplete="off" data-testid="word" /></Field>
              <Button type="submit" size="lg" block data-testid="approve">
                <DocWords id="approve" locale={locale} /></Button>
            </form>}
      </Card> : null}
    </div>}
  </div>;
}
