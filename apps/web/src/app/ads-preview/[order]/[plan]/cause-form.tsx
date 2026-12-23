// "Something people may be commenting about": the client's own words,
// which the comment watch counts as the cause of a rise in comments.
import { Button } from "../../../../components/ui/button";
import { Card } from "../../../../components/ui/card";
import { WordGuard } from "../../../../components/client/word-guard";
import { tellCause } from "./actions";
import type { CauseView } from "./door";

const SM = "text-sm leading-relaxed";

export function CauseForm({ view, lang, order, plan, platforms }: {
  view: CauseView; lang: "en" | "ar"; order: string; plan: string;
  platforms: { id: string; label: string }[] }) {
  const w = (k: keyof CauseView["lines"]) => view.lines[k][lang];
  const where = (id: string) =>
    platforms.find((p) => p.id === id)?.label ?? w("all");
  return <Card data-testid="cause">
    <h2 className="text-lg font-semibold" dir="auto">{w("title")}</h2>
    <p className={SM} dir="auto">{w("lead")}</p>
    {view.filed.length > 0 ? <ul className={`mt-2 ${SM}`}>
      {view.filed.map((x) => <li key={x.id} data-testid="cause-filed"
        dir="auto">{w("filed")} ({where(x.about)}):{" "}
        <bdi>{x.words}</bdi></li>)}</ul> : null}
    <form action={tellCause} className="mt-3 grid gap-2">
      <input type="hidden" name="order" value={order} />
      <input type="hidden" name="plan" value={plan} />
      <label className={SM} dir="auto">{w("about")}
        <select name="about" className="mt-1 w-full rounded-xl border p-2">
          <option value="all">{w("all")}</option>
          {platforms.map((p) =>
            <option key={p.id} value={p.id}>{p.label}</option>)}
        </select></label>
      <label className={SM} dir="auto">{w("note")}
        <WordGuard kind="other">
          <textarea name="words" required maxLength={view.max} dir="auto"
            className="mt-1 w-full rounded-xl border p-2" />
        </WordGuard></label>
      <Button type="submit" variant="outline">{w("send")}</Button>
    </form>
  </Card>;
}
