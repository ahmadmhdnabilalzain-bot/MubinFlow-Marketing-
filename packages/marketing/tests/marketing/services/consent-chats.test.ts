// Every chat a client writes in is heard: a new chat collection that the
// consent does not read is found here.
import { describe, expect, it } from "vitest";
import { MARKETING_COLLECTIONS } from "../../../src/marketing";
import { MARKETING_CLIENT_CHATS } from
  "../../../src/marketing/services/consent-chats";

describe("the chats consent reads", () => {
  it("are every chat collection on record", () => {
    const chats = Object.keys(MARKETING_COLLECTIONS)
      .filter((n) => n.endsWith("-chat")).sort();
    expect([...MARKETING_CLIENT_CHATS].sort()).toEqual(chats);
  });
});
