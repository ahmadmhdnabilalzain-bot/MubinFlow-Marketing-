// The client's own calendars: connect, disconnect, or connect again.
import { Button, Card } from "../../../components/app";
import { withBase } from "../../../lib/base-path";
import type { calendarView } from "../../../server/commerce-node";
import { dropCalendar } from "./actions";
import type { Say } from "./words";

type View = Awaited<ReturnType<typeof calendarView>>;

export function CalendarCard({ view, say }: { view: View; say: Say }) {
  const shown = view.filter((v) => v.offered || v.linked || v.lost);
  if (shown.length === 0) return null;
  return <Card className="grid gap-3 p-5" data-testid="calendars">
    <h2 className="app-t-h2">{say("calendar")}</h2>
    <p className="app-t-small">{say("calendarNote")}</p>
    {shown.map((v) => <div key={v.provider}
      className="flex flex-wrap items-center gap-3">
      {v.linked && <span>{say("connected", { name: v.name })}</span>}
      {v.lost && <span role="alert">
        {say("reconnect", { name: v.name })}</span>}
      {!v.linked && v.offered && <a
        className="app-focus inline-flex min-h-11 items-center underline"
        href={withBase(`/client/commerce/calendar/${v.provider}/go`)}>
        {say("connect", { name: v.name })}</a>}
      {(v.linked || v.lost) && <form action={dropCalendar}>
        <input type="hidden" name="provider" value={v.provider} />
        <Button type="submit" variant="secondary">
          {say("disconnect", { name: v.name })}</Button>
      </form>}
    </div>)}
  </Card>;
}
