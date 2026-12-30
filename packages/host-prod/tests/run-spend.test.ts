// Every spend is counted: the money a run has spent is stored at each
// turn, through the sink the host gives its runner.
import { describe, expect, it } from "vitest";
import { END, TASK, fakeHost, make, scripted }
  from "../../runner/tests/kit";
import { pgRecords } from "../src/kv";
import { runSpendSink, type RunSpend } from "../src/run-spend";
import { freshDb, host } from "./kit";

describe("the host's run sink", () => {
  it("holds the cost so far while the run goes on", async () => {
    const db = await freshDb();
    const h = await host(db);
    const now = () => "2026-12-25T10:00:00.000Z";
    const kept = () => pgRecords(db, now).get<RunSpend>("run-spend",
      `${TASK.client}/${TASK.id}/${began}`);
    let began = "";
    const during: (RunSpend | undefined)[] = [];
    const sink = runSpendSink(db, now);
    const session = scripted(async (req) => {
      req.emit({ kind: "turn", turns: 1, costMicros: 700,
        usage: END.usage });
      await new Promise((ok) => setTimeout(ok, 200));
      during.push(await kept());
      req.emit({ kind: "turn", turns: 2, costMicros: 1900,
        usage: END.usage });
      return { turns: 2 };
    });
    const { runner } = make(session, undefined, undefined, { sink: {
      event: (e) => {
        if (e.kind === "turn") began = e.began;
        return sink.event(e);
      } } });
    await runner.run(TASK.client, { task: TASK, tools: fakeHost().host });
    expect(during[0]).toMatchObject({ turns: 1, task: TASK.id });
    expect(during[0]!.costMicros).toBeGreaterThanOrEqual(700);
    expect(await kept()).toMatchObject({ turns: 2 });
    expect((await kept())!.costMicros).toBeGreaterThanOrEqual(1900);
    await h.close();
  });
});
