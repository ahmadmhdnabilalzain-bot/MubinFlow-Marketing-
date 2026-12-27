// A row past its answer time reaches the team's alerts once, also after a
// restart of the service.
import { expect, it } from "vitest";
import { BUILD_DONE, serviceHost } from "../src";
import { CLIENT, freshDb, host } from "./kit";

it("is filed once in the alert book", async () => {
  const h = await host(await freshDb());
  for (let n = 0; n < 2; n += 1) {
    await serviceHost(h, BUILD_DONE).overdue!(CLIENT, "work-stopped:x:1",
      "nobody has answered");
  }
  const got = await h.alerts.book.get("work-stopped:x:1");
  expect(got).toMatchObject({ client: CLIENT, severity: "critical" });
});
