// The deploy step of a site's form server: the tables and the hourly
// job, through the host's API. Refusals say which part failed.
import { expect, test } from "vitest";
import { SCHEMA } from "../src/d1-count";
import { HELD_SCHEMA } from "../src/hold";
import { provisionForm } from "../src/form-provision";
import type { Http, HttpRequest } from "../src/http";

const facts = { accountId: "acc", databaseId: "db", script: "site" };
const fake = (fail?: string) => {
  const sent: HttpRequest[] = [];
  const http: Http = async (r) => {
    sent.push(r);
    const bad = fail && r.url.includes(fail);
    return { status: bad ? 403 : 200, headers: {}, body:
      new TextEncoder().encode(JSON.stringify({ success: !bad })) };
  };
  return { http, sent };
};

test("creates every table, then sets the hourly job", async () => {
  const { http, sent } = fake();
  const r = await provisionForm(http, "token", facts);
  expect(r.ok).toBe(true);
  const sql = sent.slice(0, -1).map((s) => JSON.parse(s.body as string).sql);
  expect(sql).toEqual([...SCHEMA, HELD_SCHEMA]);
  expect(sql.join(" ")).toContain("beat");
  const cron = sent.at(-1)!;
  expect(cron.method).toBe("PUT");
  expect(cron.url).toContain("/accounts/acc/workers/scripts/site/schedules");
  expect(JSON.parse(cron.body as string)).toEqual([{ cron: "17 * * * *" }]);
});

test("a refused call is reported and nothing follows", async () => {
  const { http, sent } = fake("/d1/");
  const r = await provisionForm(http, "token", facts);
  expect(r).toMatchObject({ ok: false });
  expect(JSON.stringify(r)).toContain("table");
  expect(sent).toHaveLength(1);
});

test("a missing fact is refused before any call", async () => {
  const { http, sent } = fake();
  const r = await provisionForm(http, "token", { ...facts, databaseId: "" });
  expect(r).toMatchObject({ ok: false });
  expect(sent).toHaveLength(0);
});
