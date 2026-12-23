// A busy day loses no enquiry, and a flood does not fill the client's
// mailbox: past a site's ceiling each one is kept and thanked, sent in
// one digest an hour, and our team is told to look.
import { describe, expect, it } from "vitest";
import { DIGEST_ROWS } from "../src/form-digest";
import { SITE_HARD, SITE_HOUR } from "../src/form-overflow";
import { recorderTransport } from "../src/mail-transport";
import {
  enquiry, matters, numbers, send, toClient, world, type World,
} from "./form-kit";

const floods = (w: World) => matters(w, "form-flood");

describe("a busy form", () => {
  it("loses none of 150 enquiries in a day", async () => {
    const w = await world();
    for (let i = 0; i < 150; i++) {
      const a = await enquiry(w, i);
      expect(a.status).toBe(200);
      expect(a.body.notice).toMatch(/Thank you/);
    }
    const mail = recorderTransport();
    await send(w, mail);
    expect(numbers(mail).size).toBe(150);
    expect(toClient(mail)).toHaveLength(SITE_HOUR + 1);
    expect(toClient(mail).at(-1)!.text).toContain("120 more enquiries");
    expect(await floods(w)).toHaveLength(1);
  }, 200_000);

  it("keeps a flood of 5,000 out of the inbox and refuses only past "
    + "the hard ceiling, telling the team", async () => {
    const w = await world();
    let taken = 0, refused = 0;
    for (let i = 0; i < 5000; i++) {
      const a = await enquiry(w, i);
      if (a.status === 200) taken++;
      else {
        refused++;
        expect(a.status).toBe(429);
        expect(a.body.notice).toMatch(/again/);
      }
    }
    expect([taken, refused]).toEqual([SITE_HARD, 5000 - SITE_HARD]);
    const mail = recorderTransport();
    await send(w, mail);
    // the singles, then the digest in parts a mail provider takes
    expect(toClient(mail)).toHaveLength(SITE_HOUR
      + Math.ceil((SITE_HARD - SITE_HOUR) / DIGEST_ROWS));
    expect(numbers(mail).size).toBe(SITE_HARD);
    const told = await floods(w);
    expect(told).toHaveLength(2);
    expect(told.flatMap((q) => q.reasons).join()).toMatch(/refus/);
  }, 600_000);
});
