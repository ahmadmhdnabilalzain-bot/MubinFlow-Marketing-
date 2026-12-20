import { Button, Card } from "../app";
import { say, type Filters, type Lang } from "../../owner/model";
import { UI } from "../../owner/ui-words";

/** The look of a field, shared with the kit's own inputs. */
export const FIELD = "app-focus mt-1.5 block min-h-11 w-full "
  + "rounded-app-control bg-app-surface px-3.5 text-[0.9375rem] "
  + "text-app-ink shadow-app-ring-strong hover:shadow-app-ring-hover "
  + "focus-visible:shadow-app-ring-focus focus-visible:outline-none "
  + "ar:text-[1.0625rem]";

type Opt = { id: string; name: string };

/** Range and filters as a plain form: it reloads the page with the
 * choice in the address, so it works without a script. */
export function FilterBar({ lang, f, clients, agents, states, action }: {
  lang: Lang; f: Filters; clients: Opt[]; agents?: string[];
  states?: Opt[]; action: string }) {
  const w = (x: { en: string; ar: string }) => say(x, lang);
  const lab = "app-t-label min-w-0";
  return <Card className="p-4"><form method="get" action={action}
    className={"grid grid-cols-2 items-end gap-3 md:grid-cols-3 "
      + "lg:grid-cols-6"} data-testid="filters">
    <label className={lab}>{w(UI.from)}
      <input type="date" name="from" defaultValue={f.from ?? ""}
        className={FIELD} /></label>
    <label className={lab}>{w(UI.to)}
      <input type="date" name="to" defaultValue={f.to ?? ""}
        className={FIELD} /></label>
    <label className={lab}>{w(UI.client)}
      <select name="client" defaultValue={f.client ?? ""}
        className={FIELD}>
        <option value="">{w(UI.all)}</option>
        {clients.map((c) => <option key={c.id} value={c.id}>{c.name}
        </option>)}</select></label>
    {agents ? <label className={lab}>{w(UI.agent)}
      <select name="agent" defaultValue={f.agent ?? ""} className={FIELD}>
        <option value="">{w(UI.all)}</option>
        {agents.map((a) => <option key={a} value={a}>{a}</option>)}
      </select></label> : null}
    {states ? <label className={lab}>{w(UI.state)}
      <select name="state" defaultValue={f.state ?? ""} className={FIELD}>
        <option value="">{w(UI.all)}</option>
        {states.map((s) => <option key={s.id} value={s.id}>{s.name}
        </option>)}</select></label> : null}
    <Button type="submit" variant="secondary">{w(UI.apply)}</Button>
  </form></Card>;
}
