// The coded deploy of a site's form server, against a fake host API.
import { expect, test } from "vitest";
import { deployForm, planForm, type FormDeploy } from "../src/form-deploy";
import type { Http, HttpRequest } from "../src/http";

const input: FormDeploy = {
  config: JSON.stringify({ form: { id: "contact" }, events: {},
    values: {} }),
  code: "export default {}",
  facts: { accountId: "acc", script: "site-form", databaseId: "db",
    keysId: "kv", inbox: "team@demo.example",
    mailFrom: "form@send.demo.example", stage: "live" },
};
const fake = (fail?: string) => {
  const sent: HttpRequest[] = [];
  const http: Http = async (r) => {
    sent.push(r);
    const bad = !!fail && r.url.includes(fail);
    return { status: bad ? 403 : 200, headers: {}, body:
      new TextEncoder().encode(JSON.stringify({ success: !bad })) };
  };
  return { http, sent };
};
const metadata = async (r: HttpRequest) => JSON.parse(await
  ((r.body as FormData).get("metadata") as Blob).text());

test("a dry run lists what it would create and calls nothing", () => {
  const plan = planForm(input);
  expect(plan.ok).toBe(true);
  const text = plan.ok ? plan.lines.join("\n") : "";
  for (const part of ["site-form", "COUNTS", "HOLD_KEYS", "LIMIT", "CLICKS",
    "EMAIL", "beat", "held", "17 * * * *"]) expect(text).toContain(part);
});

test("uploads with its bindings, then tables, then the job", async () => {
  const { http, sent } = fake();
  expect((await deployForm(http, "token", input)).ok).toBe(true);
  expect(sent[0]!.url).toContain("/accounts/acc/workers/scripts/site-form");
  const m = await metadata(sent[0]!);
  const byName = Object.fromEntries(m.bindings.map(
    (b: { name: string }) => [b.name, b]));
  expect(byName["COUNTS"]).toMatchObject({ type: "d1", id: "db" });
  expect(byName["HOLD_KEYS"]).toMatchObject({ namespace_id: "kv" });
  expect(byName["LIMIT"]).toMatchObject({ type: "ratelimit" });
  expect(byName["CLICKS"]).toMatchObject({ type: "ratelimit" });
  expect(byName["EMAIL"]).toMatchObject({ type: "send_email",
    destination_address: "team@demo.example" });
  expect(sent.at(-1)!.url).toContain("/schedules");
});

test("a preview gets no mail binding", async () => {
  const { http, sent } = fake();
  await deployForm(http, "token",
    { ...input, facts: { ...input.facts, stage: "preview" } });
  expect((await metadata(sent[0]!)).bindings.map(
    (b: { name: string }) => b.name)).not.toContain("EMAIL");
});

test("sending stays off: no deploy switches it on", async () => {
  const { http, sent } = fake();
  await deployForm(http, "token", input);
  const names = (await metadata(sent[0]!)).bindings.map(
    (b: { name: string }) => b.name);
  expect(names).not.toContain("MAIL_SENDING");
});

test("a missing fact or a broken config stops before any call", async () => {
  const { http, sent } = fake();
  const bare = { ...input, facts: { ...input.facts, keysId: "" } };
  expect(await deployForm(http, "token", bare)).toMatchObject({ ok: false });
  expect(await deployForm(http, "token", { ...input, config: "{" }))
    .toMatchObject({ ok: false });
  expect(planForm(bare)).toMatchObject({ ok: false });
  expect(sent).toHaveLength(0);
});

test("a refused upload creates no table and no job", async () => {
  const { http, sent } = fake("/workers/scripts/");
  expect(await deployForm(http, "token", input)).toMatchObject({ ok: false });
  expect(sent).toHaveLength(1);
});

test("a redeploy keeps settings switched on by hand", async () => {
  const { http, sent } = fake();
  await deployForm(http, "token", input);
  expect((await metadata(sent[0]!)).keep_bindings)
    .toEqual(["plain_text", "secret_text"]);
});
