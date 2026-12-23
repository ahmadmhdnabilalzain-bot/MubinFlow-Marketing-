// The documents and pages a client gave: how much of each was read, what
// could not be, and a way to take one out with all that came from it.
import type {
  MarketingDossier, MarketingDossierDocument,
} from "@payroll/contract";
import { Button, Card } from "../app";
import { More, w, type Acts, type L } from "./profile-line";
import { DOT } from "../../lib/format";

const bare = (name: string) => name.replace(/^https?:\/\//, "");

const reading = (l: L, x: MarketingDossierDocument) => {
  if (!x.sheet) return w(l, "unread");
  const pages = x.pages ?? 1;
  const unread = x.unread?.length ?? 0;
  return [x.kind === "link" ? "" : w(l, "pages", { n: String(pages) }),
    unread ? w(l, "partly", { n: String(unread) }) : w(l, "full"),
    w(l, "read", { n: String(x.sheet.facts) })]
    .filter(Boolean).join(DOT);
};

function Doc({ x, l, acts }: { x: MarketingDossierDocument; l: L;
  acts: Acts }) {
  const missed = [...x.unread ?? [], ...x.sheet?.leftOut ?? []];
  const warn = !x.sheet || Boolean(x.unread?.length);
  return <li data-testid="profile-document" className={"group grid "
    + "grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 py-3"}>
    <div className="col-start-1 row-start-1 min-w-0">
      <p dir="auto" className="app-t-body break-all">{bare(x.name)}</p>
      <p dir="auto" className={`app-t-small mt-0.5 ${warn ? "text-app-warn"
        : "text-app-text-3"}`}>{reading(l, x)}</p>
      {!x.sheet && x.why ? <p dir="auto"
        className="app-t-small mt-0.5 break-words">{x.why}</p> : null}
      {missed.length ? <details className="mt-1">
        <summary className={"app-focus app-t-small flex min-h-11 "
          + "cursor-pointer items-center md:min-h-8"}>
          {w(l, "missed", { n: String(missed.length) })}</summary>
        <ul className="app-t-small m-0 grid gap-1 ps-4">
          {missed.map((m, i) => <li key={i} dir="auto">{m}</li>)}</ul>
      </details> : null}
    </div>
    <More label={`${w(l, "remove")}: ${bare(x.name)}`}>
      <p className="app-t-small">{w(l, "removeDocument")}</p>
      <form action={acts.removeDocument}>
        <input type="hidden" name="id" value={x.id} />
        <Button type="submit" variant="danger" size="sm">
          {w(l, "removeAll")}</Button>
      </form>
    </More>
  </li>;
}

export function Documents({ d, l, acts }: { d: MarketingDossier; l: L;
  acts: Acts }) {
  const docs = d.documents.filter((x) => !x.removedAt);
  if (!docs.length) return null;
  return <section className="grid gap-3" id="documents">
    <h2 className="app-t-h2">{w(l, "documents")}</h2>
    <Card className="py-1"><ul className={"m-0 list-none divide-y "
      + "divide-app-line p-0"}>
      {docs.map((x) => <Doc key={x.id} x={x} l={l} acts={acts} />)}
    </ul></Card>
  </section>;
}
