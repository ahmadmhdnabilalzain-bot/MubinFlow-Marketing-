// One website document as the client reads it: the site copy page by
// page, English beside Arabic (stacked on a phone), the others as text;
// and the form to ask for a change to it.
import { Button, Card, CardHeader, Field, Textarea } from "../app";
import type { SiteDoc } from "../../server/client-docs";
import { docLine, DocWords } from "./doc-words";
import { Finishing } from "./finishing";
import { WordGuard }
  from "./word-guard";

const NAME = { "website-brief": "brief", "arabic-brand-sheet": "sheet",
  "website-copy": "copy" } as const;
type Locale = "en" | "ar";

/** Paragraphs, with the copy's own `#` lines as headings. */
function Text({ value, lang }: { value: string; lang: Locale }) {
  return <div lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}
    className="grid content-start gap-2">
    {value.split(/\n{2,}/).map((b, i) => /^#+ /.test(b)
      ? <p key={i} className="app-t-label">{b.replace(/^#+ /, "")}</p>
      : <p key={i} className="app-t-body whitespace-pre-line">{b}</p>)}
  </div>;
}

function Pages({ pages, locale }: { pages: NonNullable<SiteDoc["pages"]>;
  locale: Locale }) {
  return <>{pages.map((p) => <section key={p.path} data-testid="doc-page"
    className="mt-5 border-t border-app-line pt-4">
    <h3 className="app-t-h3">
      <DocWords id="page" locale={locale} vars={{ path: p.path }} /></h3>
    <div className="mt-3 grid gap-5 md:grid-cols-2">
      <Text value={p.english} lang="en" />
      <Text value={p.arabic} lang="ar" />
    </div>
  </section>)}</>;
}

function Change({ doc, locale, action }: { doc: SiteDoc; locale: Locale;
  action: (form: FormData) => Promise<void> }) {
  const note = docLine("note", locale);
  return <details className="mt-5">
    <summary className="app-t-label flex min-h-11 cursor-pointer
      items-center"><DocWords id="change" locale={locale} /></summary>
    <form action={action} className="mt-2 grid gap-3">
      <input type="hidden" name={`token:${doc.artifact}`}
        value={doc.token} />
      <WordGuard kind="docNote">
        <Field id={`note-${doc.artifact}`} label={note.text}>
          <Textarea name="note" required dir="auto" /></Field>
      </WordGuard>
      <Button type="submit" variant="secondary"
        data-testid={`send-${doc.artifact}`}>
        <DocWords id="send" locale={locale} /></Button>
    </form>
  </details>;
}

export function SiteDocument({ doc, locale, action }: { doc: SiteDoc;
  locale: Locale; action?: (form: FormData) => Promise<void> }) {
  const title = docLine(NAME[doc.artifact], locale).text;
  return <Card data-testid={`doc-${doc.artifact}`}
    data-state={doc.state}>
    <CardHeader title={title} level={2} />
    {doc.state !== "waiting" ? <p className="app-t-body">
      <DocWords id={`state-${doc.state}`} locale={locale} /></p> : null}
    {doc.newer ? <Finishing line="finishingNew" /> : null}
    {doc.checking ? <Finishing line="checkingNew" /> : null}
    {doc.text ? <div lang="en" dir="ltr"
      className="app-t-small whitespace-pre-wrap">{doc.text}</div> : null}
    {doc.pages ? <Pages pages={doc.pages} locale={locale} /> : null}
    {doc.state === "waiting" && action
      ? <Change doc={doc} locale={locale} action={action} /> : null}
  </Card>;
}
