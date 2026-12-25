// The client's intake answer to "where should enquiries go" is used: a
// named address takes the forms' mail, though the account's differs.
import { describe, expect, it } from "vitest";
import {
  count, deliver, enquiry, OWNER, send, toClient, world,
} from "./form-kit";
import { recorderTransport } from "../src/mail-transport";

const DESK = "desk@bakery.example";

describe("a named enquiry address", () => {
  it("gets the enquiry, not the account's e-mail", async () => {
    const w = await world();
    await deliver(w, "MF-1", OWNER, DESK);
    expect((await enquiry(w, 1)).body.ok).toBe(true);
    const mail = recorderTransport();
    await send(w, mail, 2);
    expect(toClient(mail, DESK)).toHaveLength(1);
    expect(toClient(mail, DESK)[0]!.text).toContain("enquiry 1;");
    expect(toClient(mail, OWNER)).toHaveLength(0);
    expect(await count(w, "form-named")).toBe(1);
  });

  it("with none, follows the account's e-mail as it changes", async () => {
    const w = await world();
    w.book.email = "new@bakery.example";
    await enquiry(w, 2);
    const mail = recorderTransport();
    await send(w, mail, 2);
    expect(toClient(mail, "new@bakery.example")).toHaveLength(1);
  });
});
