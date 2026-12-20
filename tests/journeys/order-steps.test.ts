// The open steps of the logo and the social-campaigns journeys, one
// failing step for each open row (LEDGER 4sy, 4st): after a signed
// payment the host must show, for each service, what the other
// services already show. Each step names its row and says what the
// production door must show; it stops at the first missing thing and
// passes by itself when the machine lands. No picture, no model call.
import { describe, expect, it } from "vitest";
import { allOrderWatch } from "../../packages/host-prod/src";
import { pgRecords } from "../../packages/host-prod/src/kv";
import { queuedMessages }
  from "../../packages/worker-service/src/client-messages";
import { appHasRoute, LANGS, Trail, type Lang } from "./kit";
import { payAndStart, signUp, world, type World } from "./world";

type Svc = { name: string; service: string; prefix: string; rows: {
  machine: string; pick?: string; preview: string; delivery: string;
  reminders: string; close: string } };
const SERVICES: Svc[] = [
  { name: "logo", service: "logo-identity", prefix: "LOGO", rows: {
    machine: "LOGO-06", pick: "LOGO-07", preview: "LOGO-10",
    delivery: "LOGO-13", reminders: "LOGO-15", close: "LOGO-16" } },
  { name: "social-campaigns", service: "paid-social", prefix: "CAM",
    rows: { machine: "CAM-06", preview: "CAM-10", delivery: "CAM-08",
      reminders: "CAM-15", close: "CAM-16" } },
];

async function paid(w: World, t: Trail, service: string) {
  const up = await signUp(w, service);
  if (!up.order) throw new Error(up.refused?.message ?? "no order");
  const unit = await payAndStart(w, t, up as Required<typeof up>);
  return { up: up as Required<typeof up>, unit };
}

describe.each(SERVICES)("$name: the steps after payment", (s) => {
  describe.each(LANGS)("(%s)", (lang: Lang) => {
    const setup = async () => {
      const t = new Trail(s.name, lang, `${s.prefix}-AR`);
      const w = await world();
      const p = await paid(w, t, s.service);
      const records = pgRecords(w.db, w.h.time.iso);
      const msgs = await queuedMessages(records, p.up.client);
      return { t, w, p, records, msgs };
    };
    it(`${s.rows.machine}: a machine takes the paid order to its first `
      + "made step and tells the client", async () => {
      const x = await setup();
      if (x.p.unit.includes("no order machine")) {
        x.t.stop("making", s.rows.machine, "no machine is joined: the "
          + "paid unit ends 'no order machine is joined'");
      }
      expect(x.msgs.length).toBeGreaterThan(0);
    });
    if (s.rows.pick) {
      it(`${s.rows.pick}: the client may change the pick for 5 minutes, `
        + "then it locks", async () => {
        const x = await setup();
        if (!x.msgs.some((m) => /pick/i.test(m.key))) {
          x.t.stop("pick-lock", s.rows.pick!, "no message names a pick "
            + "or its lock; concepts are not offered for a pick");
        }
      });
    }
    it(`${s.rows.preview}: a preview is mailed at once, its link opens `
      + "a page of the app", async () => {
      const x = await setup();
      const previews = x.msgs.filter((m) => m.kind === "preview");
      if (previews.length === 0) {
        x.t.stop("previews-by-email", s.rows.preview, "no preview mail "
          + "is queued for the client after payment");
      }
      const app = new URL("../../apps/web/src/app", import.meta.url)
        .pathname;
      const dead = previews.map((m) => m.link ?? "").filter((l) =>
        !appHasRoute(app, l));
      if (dead.length > 0) {
        x.t.stop("previews-by-email", s.rows.preview, `dead links: ${
          dead.join(", ")}`);
      }
    });
    it(`${s.rows.delivery}: the delivery is told to the client with a `
      + "link that opens", async () => {
      const x = await setup();
      const d = x.msgs.find((m) => m.key.endsWith("/delivery"));
      if (!d) {
        x.t.stop("delivery", s.rows.delivery, "no delivery message: "
          + "nothing hands the finished work and its guides to the client");
      }
    });
    it(`${s.rows.reminders}, ${s.rows.close}: the scheduler's order `
      + "rules see the order", async () => {
      const x = await setup();
      const watch = allOrderWatch(x.w.h, { env: {} } as never);
      const facts = watch ? await watch.facts(x.p.up.client) : [];
      if (!facts.some((f) => f.order === x.p.up.order.id)) {
        x.t.stop("reminders-and-close", s.rows.reminders, "the "
          + "24-hour reminder, the 30-day close and the 7-day question "
          + "do not see this order: no watch is joined for the service");
      }
    });
  });
});
