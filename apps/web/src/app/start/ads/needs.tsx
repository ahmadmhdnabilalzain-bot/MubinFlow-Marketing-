import { ADS_NEEDS } from "@payroll/contract";

export type NeedWords = Record<string, { ask: string; help: string }>;
type Words = { needs: NeedWords; choose: string; yes: string; no: string };

const input = "app-focus rounded-app-control bg-app-sunken px-3 py-2 "
  + "w-full";

/** The questions one platform needs before we can start its ad, shown
 * only while that platform is ticked. */
export function Needs({ platform, w, was }: { platform: string;
  w: Words; was: (k: string) => string }) {
  const asked = ADS_NEEDS.filter((n) => n.platform === platform);
  if (asked.length === 0) return null;
  return <div className="hidden gap-2
    group-has-[[name=platform]:checked]/p:grid">
    {asked.map((n) => <label key={n.field} className="grid gap-1">
      {w.needs[n.field]!.ask}
      {n.kind === "yes"
        ? <select name={n.field} className={input}
          defaultValue={was(n.field)}>
          <option value="">{w.choose}</option>
          <option value="yes">{w.yes}</option>
          <option value="no">{w.no}</option></select>
        : <input name={n.field} dir="ltr" className={input}
          defaultValue={was(n.field)} />}
      <span className="app-t-small">{w.needs[n.field]!.help}</span>
    </label>)}
  </div>;
}
