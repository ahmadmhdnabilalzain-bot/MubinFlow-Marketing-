// Which order may go live as our own site: the one recorded, with the
// owner's yes. None is recorded now, so none may.
import { afterEach, describe, expect, it, vi } from "vitest";

const MADE = "nakhla-own-site";
const yes = (order: unknown) =>
  ({ order: order as string, ownerYes: "t" });

/** The check as it is with `id` recorded, put in by hand. */
async function checkWith(id?: string) {
  vi.resetModules();
  // without an id the real record is read, past the suite's stand-in
  if (id) {
    vi.doMock("../src/own-site-order", () => ({ OWN_SITE_ORDER: id }));
  } else vi.doUnmock("../src/own-site-order");
  return import("../src/own-site");
}
afterEach(() => { vi.doUnmock("../src/own-site-order"); });

describe("our own site's order", () => {
  it("none is recorded: no order goes live, and it is said", async () => {
    const { isOwnSite, clientSite, OWN_SITE_ORDER } = await checkWith();
    expect(OWN_SITE_ORDER).toBeNull();
    for (const order of [MADE, "bakery-7", "", null, undefined]) {
      expect(isOwnSite(yes(order)), String(order)).toBe(false);
      expect(clientSite(yes(order))).toMatchObject({ ok: false,
        code: "client-site", message: expect.stringMatching(
          /no order of our own site is recorded/) });
    }
  });
  it("the recorded order passes on the owner's yes, no other", async () => {
    const { isOwnSite, clientSite } = await checkWith(MADE);
    expect(isOwnSite(yes(MADE))).toBe(true);
    expect(clientSite(yes(MADE))).toBeNull();
    expect(isOwnSite({ order: MADE, ownerYes: " " })).toBe(false);
    for (const order of ["bakery-7", "", null, undefined]) {
      expect(isOwnSite(yes(order)), String(order)).toBe(false);
    }
    expect(isOwnSite(undefined)).toBe(false);
  });
});
