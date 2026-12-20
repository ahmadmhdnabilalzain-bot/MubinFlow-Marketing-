import { say, type Filters, type Lang } from "../../owner/model";
import { UI } from "../../owner/ui-words";

const box = "mt-1 min-h-10 rounded-xl border border-line bg-card px-3 "
  + "text-sm";

type Opt = { id: string; name: string };

/** Range and filters as a plain form: it reloads the page with the
 * choice in the address, so it works without a script. */
export function FilterBar({ lang, f, clients, agents, states, action }: {
  lang: Lang; f: Filters; clients: Opt[]; agents?: string[];
  states?: Opt[]; action: string }) {
  const w = (x: { en: string; ar: string }) => say(x, lang);
  return <form method="get" action={action} className={
    "mb-6 flex flex-wrap items-end gap-3"} data-testid="filters">
    <label className="text-xs text-ink-3">{w(UI.from)}
      <input type="date" name="from" defaultValue={f.from ?? ""}
        className={`${box} block`} /></label>
    <label className="text-xs text-ink-3">{w(UI.to)}
      <input type="date" name="to" defaultValue={f.to ?? ""}
        className={`${box} block`} /></label>
    <label className="text-xs text-ink-3">{w(UI.client)}
      <select name="client" defaultValue={f.client ?? ""}
        className={`${box} block`}>
        <option value="">{w(UI.all)}</option>
        {clients.map((c) => <option key={c.id} value={c.id}>{c.name}
        </option>)}</select></label>
    {agents ? <label className="text-xs text-ink-3">{w(UI.agent)}
      <select name="agent" defaultValue={f.agent ?? ""}
        className={`${box} block`}>
        <option value="">{w(UI.all)}</option>
        {agents.map((a) => <option key={a} value={a}>{a}</option>)}
      </select></label> : null}
    {states ? <label className="text-xs text-ink-3">{w(UI.state)}
      <select name="state" defaultValue={f.state ?? ""}
        className={`${box} block`}>
        <option value="">{w(UI.all)}</option>
        {states.map((s) => <option key={s.id} value={s.id}>{s.name}
        </option>)}</select></label> : null}
    <button type="submit" className={"min-h-10 rounded-xl bg-accent px-4 "
      + "text-sm font-medium text-accent-ink"}>{w(UI.apply)}</button>
  </form>;
}
