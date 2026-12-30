// Every owner rule card of a service is in the text the knowledge door
// hands that service's maker, writer and judge.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PIECES, lineOf, missing, reach, seatLosses, seatText, SEAT_IDS }
  from "./rule-reach.mjs";

test("a card the text does not hold is named, a cut one included", () => {
  const cards = [{ id: "1aa", text: "Stay plain." },
    { id: "1ab", text: "Dream big." }];
  assert.deepEqual(missing(lineOf(cards[0]), cards), [cards[1]]);
  assert.deepEqual(missing("- 1aa: Stay\n- 1ab: Dream", cards), cards);
});

test("every binding card reaches the maker, writer and judge", () => {
  const rows = reach();
  assert.equal(rows.length, Object.keys(PIECES).length);
  for (const r of rows) {
    assert.ok(r.cards.length > 100, `${r.piece}: ${r.cards.length} cards`);
    for (const s of r.seats) {
      assert.deepEqual(s.lost.map((c) => c.id), [],
        `${r.piece} ${s.role}`);
    }
  }
});

test("rules the owner named reach the seats they bind", () => {
  const rows = Object.fromEntries(reach().map((r) => [r.piece, r]));
  const has = (piece, id) => rows[piece].cards.some((c) => c.id === id);
  for (const id of ["5ax", "5ai", "5ay", "4zm", "4zt"]) {
    assert.ok(has("film", id), `film ${id}`);
  }
  assert.ok(has("website", "5af") && has("website", "4yj"));
  assert.ok(has("ad", "5bf") && has("carousel", "4zd"));
});

test("every seat keeps every rule id it held (5dt)", () => {
  assert.deepEqual(seatLosses(), []);
  const kept = JSON.parse(fs.readFileSync(SEAT_IDS, "utf8"));
  assert.equal(Object.keys(kept.seats).length, 23);
  assert.ok(kept.common.includes("4qs"));
});

test("a rule dropped from one seat is named", () => {
  const got = seatLosses(undefined, (role, service, root) => {
    const t = seatText(role, service, root);
    return role === "copywriter" ? t.replaceAll("4qs", "") : t;
  });
  assert.ok(got.length > 0);
  assert.ok(got.every((x) => / copywriter: 4qs$/.test(x)), got[0]);
});
