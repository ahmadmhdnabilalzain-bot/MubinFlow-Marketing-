// The road, end to end, with no model: one client from sign-up to the
// month's figures on the production host (an in-process PostgreSQL),
// scripted agents and vendors, the queue served by a worker loop. Each
// step asserts what it left; the account of the road is written at the
// end. A step that cannot be walked is named in the account with the
// two parts that do not fit.
import { mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi }
  from "vitest";
import { openRoad, type Road } from "../src";
import { pieceChain } from "../src/steps-piece-gap";
import {
  answerUntilCalendar, openAndStudy, orderAndSayYes, payOrder,
} from "../src/steps-study";
import {
  clientAnswers, makeMedia, piecesWait, publishAtTheHours, silenceReleases,
  turnMetaOn,
} from "../src/steps-pieces";
import { standInViewer } from "../src/viewer-stand";
import { ROAD_CONFIG } from "../src/world";
import {
  answerAlarm, judgementsAndAlarms, learningNote, nextCalendar,
  nextOrder, thirtyDays,
} from "../src/steps-days";
import { silenceRefused } from "../src/steps-silence";
import { filmFinishRefused, finishPicture } from "../src/steps-finish";
import { linkBySignIn, setUp, signUp } from "../src/steps-start";

// the figures here are a frozen table: the real one holds none (5ca)
vi.mock("../../../org/prices.json", () =>
  import("../../engine/tests/marketing/frozen-prices.json"));
// sign-up reads its table from a file: the same frozen one
vi.stubEnv("MARKETING_PRICES_FILE", path.resolve(import.meta.dirname,
  "../../engine/tests/marketing/frozen-prices.json"));

/** The road, walked twice: with a stand-in viewer who watches the films,
 * and with none. */
function road(name: string, viewer?: typeof standInViewer) {
  describe(name, () => {
    beforeAll(async () => { r = await openRoad(ROAD_CONFIG, viewer); });
    afterAll(async () => {
      // `ROAD_ACCOUNT=<file>` keeps the account; by default it is written
      // beside the temporary files, never into the repository
      const file = process.env["ROAD_ACCOUNT"]
        ?? path.join(tmpdir(), "road-account", "ACCOUNT.md");
      // one account: of the walk whose films are watched
      if (viewer) {
        mkdirSync(path.dirname(file), { recursive: true });
        writeFileSync(file, r.acct.page("The road of one client"));
      }
      await r.stop();
    });
    steps();
  });
}

let r: Road;
const T = 480_000;
function steps() {
  it("1 signs up", () => signUp(r));
  it("2 sets the business up", () => setUp(r));
  it("3 is opened and studied", () => openAndStudy(r), T);
  it("4 orders and says yes once", () => orderAndSayYes(r));
  it("5 pays", () => payOrder(r));
  // accounts are connected after payment
  it("6 links X and TikTok through their sign-in", async () => {
    await linkBySignIn(r, "x");
    await linkBySignIn(r, "tiktok");
    const c: any = await r.w.ports.store.list(r.client, "connection");
    expect(c.records.filter((x: any) => x.record.state === "linked")
      .map((x: any) => x.record.platform).sort()).toEqual(["tiktok", "x"]);
  });
  it("7 plan and calendar", () => answerUntilCalendar(r), T);
  it("7b the piece chain walks", () => pieceChain(r), T);
  it("8 makes a picture and a film", () => makeMedia(r), T);
  it("9 turns Meta on", () => turnMetaOn(r));
  it("9b a picture is finished", () => finishPicture(r), T);
  it("9c a film is not finished", () => filmFinishRefused(r), T);
  it("10 four pieces wait", () => piecesWait(r));
  it("11 the client answers", () => clientAnswers(r));
  it("12 publishes at the hours", () => publishAtTheHours(r), T);
  it("13 silence releases", () => silenceReleases(r), T);
  it("13b silence is refused", () => silenceRefused(r), T);
  it("14 thirty days", () => thirtyDays(r), 900_000);
  it("14b the publishing log follows the signed posts", async () => {
    const l: any = await r.w.ports.store.list(r.client, "document");
    const of = (a: string) => l.records.map((x: any) => x.record.envelope)
      .filter((e: any) => e.artifact === a);
    expect(of("publishing-log").length).toBeGreaterThan(0);
    expect(of("copy-deliverable").map((e: any) => e.status))
      .toEqual(Array(7).fill("released"));
    // once posts are out, their report and the client's updates follow
    expect(of("social-report").length).toBeGreaterThan(0);
    for (const a of ["client-report", "client-update"]) {
      expect(of(a).length, a).toBeGreaterThan(0);
      expect(of(a).map((e: any) => e.status), a)
        .toEqual(of(a).map(() => "released"));
    }
  });
  it("15 judged and alarmed", () => judgementsAndAlarms(r));
  it("16 alarms are answered", () => answerAlarm(r));
  it("17 a learning note", () => learningNote(r));
  it("18 the next month is ordered and paid", () => nextOrder(r), T);
  it("19 its calendar", () => nextCalendar(r), T);
  it("20 every talk is confirmed, none left or blocked", async () => {
    const l: any = await r.w.ports.store.list(r.client, "consult");
    expect(l.records.filter((x: any) => x.record.state !== "confirmed")
      .map((x: any) => [x.record.asker, x.record.state])).toEqual([]);
  });
}

road("the road", standInViewer);
road("the road, no film watched");
