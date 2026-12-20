// The open steps of the website and support journeys that are not held
// under 4sm or waiting on the owner (LEDGER 4sy, 4st): one failing step
// for each, naming its row, passing by itself when it is fixed.
import { describe, expect, it } from "vitest";
import { runnerSteps, wiringOf } from "../../packages/host-prod/src";
import { outboxChannel }
  from "../../packages/host-prod/src/runner-outbox";
import { LANGS, Trail, type Lang } from "./kit";
import { world } from "./world";

describe.each(LANGS)("website and support open steps (%s)", (lang: Lang) => {
  it("WEB-18: a host that cannot run the order rules says so, it does "
    + "not stay silent", async () => {
    const t = new Trail("website", lang, "WEB-AR");
    const w = await world();
    const wiring = await wiringOf(w.h, {});
    if (wiring.order === undefined) {
      const said = JSON.stringify(w.h.report());
      if (!said.includes("MARKETING_ORDERS_DIR")) {
        t.stop("runner-wiring", "WEB-18", "no order folder is set, so no "
          + "website order ticks and no reminder or close runs, and the "
          + "host's report does not say so");
      }
    }
    expect(runnerSteps(w.h, wiring).length).toBeGreaterThan(0);
  });
  it("SUP-05: a client's e-mail leaves the outbox (a mail sender "
    + "takes it)", async () => {
    const t = new Trail("support", lang, "SUP-AR");
    const w = await world();
    await outboxChannel(w.db, w.h.time.ms).send({ id: "m1",
      client: "c", to: "noor@demo-bakery.example", subject: "Reply",
      en: "Your answer", ar: "إجابتك", reason: "support-reply" } as
      never);
    const steps = runnerSteps(w.h, await wiringOf(w.h, {})).map((s) =>
      s.id);
    if (!steps.some((id) => /mail|send|outbox/i.test(id))) {
      t.stop("e-mail-sent", "SUP-05", "the outbox row is written, but no "
        + "runner step or process sends it: every client e-mail (preview, "
        + "reminder, question, answer, delivery) waits in the outbox");
    }
  });
});
