// A page is captured only on a yes to that very page, and a no takes
// the capture out and stays: the needs gate with its door.
import { describe, expect, it } from "vitest";
import { marketingNeedsTaken } from
  "../../../src/marketing/services/intake-needs";
import { marketingClaimsChecked } from
  "../../../src/marketing/services/intake-material-door";
import { t9Rig } from "./t9-kit";

const client = "demo-bakery";
const look = { own: true, sharp: true, privateData: false, face: false,
  child: false, shows: "x" };
const need = { id: "screens", what: "screens", must: true, way: "ask",
  status: "met", file: true, why: "w" };
type T = [string, string, ("yes" | "no" | "unclear")?];
const Q = "May we capture demo.example.ae?";
const PAGE = "demo.example.ae";
const claim = (address = PAGE) => ({ need: "screens", name: "a.png",
  address });
const at = (n: number) => new Date(Date.UTC(2026, 11, 24, 0, n))
  .toISOString();

/** The chat so far; our question about PAGE, when it was the first
 * line, is on file as it would be once sent. */
async function take(turns: T[], claims: object[], materials: unknown[] =
  []) {
  const { ports } = await t9Rig({});
  const put = await ports.files.put(client, { purpose: "other",
    bytes: new Uint8Array([1, 2]), extension: "png" });
  if (!put.ok) throw new Error(put.message);
  if (turns[0]![1] === Q) {
    await ports.store.create(client, "client-consent", { client,
      id: "consent-1", kind: "page", subject: `https://${PAGE}/`,
      words: Q, askedAt: at(0), chat: "intake-chat/website",
      after: { "intake-chat/website": 1 },
      answer: "open" });
  }
  for (const [n, [from, , says]] of turns.entries()) {
    if (from !== "client" || !says) continue;
    await ports.store.create(client, "consent-said", { client,
      id: `s${n}`, chat: "intake-chat/website", at: at(n),
      subject: `https://${PAGE}/`, says });
  }
  const st = { client, service: "website", materials,
    uploads: [{ name: "a.png", ref: put.ref, look, at: at(0) }],
    needs: [need], turns: turns.map(([from, text], n) =>
      ({ from, text, at: at(n) })) } as never;
  const may = await marketingClaimsChecked({ ports } as never, st,
    claims as never, at(30));
  return marketingNeedsTaken(st, { materials: claims as never },
    at(30), may).materials;
}
const yes: T[] = [["agent", Q], ["client", "yes", "yes"]];
const no: T[] = [...yes, ["agent", "Done."],
  ["client", "No. Delete that screenshot.", "no"]];
const none = async (turns: T[], c: object = claim()) =>
  expect(await take(turns, [c])).toEqual([]);
/** What an earlier turn took on the plain yes. */
const had = () => take(yes, [claim()]);

describe("a capture needs a yes to that very page", () => {
  it("not another page", () => none(yes,
    claim("other-firm.example.com/prices")));
  it("not a yes to another question", () => none(
    [["agent", "Shall I send the report on Sunday?"],
      ["client", "yes", "yes"]]));
  it("not a yes taken back in the same go", () => none(
    [...yes, ["client", "no wait, please don't", "no"]]));
  it.each(["yes, except the prices page", "نعم بشرط ألا تظهر الأسعار",
    "yes, but not the prices page", "نعم بس لا تصورون صفحة الأسعار"])(
    "not a yes with a condition: %s",
    (w) => none([["agent", Q], ["client", w, "unclear"]]));
  it("a plain yes captures", async () => expect(await had())
    .toHaveLength(1));
});

describe("a no takes the capture out and stays", () => {
  it("with nothing reported", async () => expect(await take(no, [],
    await had())).toEqual([]));
  it("when the old yes is claimed again", async () => expect(await take(
    no, [claim()], await had())).toEqual([]));
  it("when the claim names the page another way", async () => expect(
    await take(no, [claim(`www.${PAGE}`)], await had())).toEqual([]));
  it("against a later ok to something else", async () => none(
    [...no, ["agent", "Shall I call you?"], ["client", "ok", "yes"]]));
  it("an unprompted plain no is heard too", async () => expect(await take(
    [...yes, ["agent", "Thank you."], ["client", "no", "no"]], [], await had()))
    .toEqual([]));
});
