// The team's rows are never shown to a client: the figures page shows a
// client only the kinds of alarm about their own figures, so a new kind
// is hidden until it is listed.
import { describe, expect, it } from "vitest";
import { MarketingAlarmKind } from "@payroll/contract";
import { buildFigures } from "../src/server/data/figures-build";
import type { Loaded } from "../src/server/data/figures-load";

const AT = "2026-12-20T06:00:00.000Z";
const row = (kind: string, subject: string) => ({ client: "fixture",
  kind, subject, raisedAt: AT, answerBy: AT, figures: subject,
  clientWords: `A matter of yours is waiting (${subject}).`,
  owner: "account-manager" });
// a stuck order's row, then every shelf, then every kind there is
const TEAM = [row("talk-held", "order 7d78a1b2 waits too long"),
  row("talk-held", "consent words Xk3"), row("talk-held", "sent back 91")];
const ALL = [...TEAM, ...MarketingAlarmKind.options
  .map((k) => row(k, `${k} subject`))];

const view = (a: "client" | "operator") => buildFigures({ rows: [],
  startsOn: "2026-10-01", standings: [], marks: [], judgements: [],
  notes: [], alarms: ALL, titles: new Map(), rivals: [], days: new Map(),
} as unknown as Loaded, a, "2026-12-20", AT, 30);

describe("the client's figures", () => {
  it("hold no team row and none of its ids", () => {
    const seen = JSON.stringify(view("client"));
    for (const word of ["talk-held", "7d78a1b2", "Xk3", "sent back 91"]) {
      expect(seen).not.toContain(word);
    }
    // two kinds are the team's own: a held talk and a price table too
    // old to read with
    expect(view("client").alarms).toHaveLength(
      MarketingAlarmKind.options.length - 2);
    expect(seen).not.toContain("price-stale");
  });

  it("the operator still reads every row", () => {
    expect(view("operator").alarms).toHaveLength(ALL.length);
  });

  it("says a noted chat row still waits, to the operator only", () => {
    const noted = { ...row("talk-held", "chat o1-website"), shelf: "chat",
      noted: [{ by: "account-manager", at: AT, words: "Looking." }] };
    const card = (a: "client" | "operator") => buildFigures({ rows: [],
      startsOn: "2026-10-01", standings: [], marks: [], judgements: [],
      notes: [], alarms: [noted], titles: new Map(), rivals: [],
      days: new Map() } as unknown as Loaded, a, "2026-12-20", AT, 30)
      .alarms[0];
    expect(card("operator")).toMatchObject({ open: true, needs: "chat",
      noted: [{ by: "account-manager", at: AT, words: "Looking." }] });
    expect(JSON.stringify(card("client") ?? {})).not.toContain("Looking.");
  });

  it("says a noted run row waits for go on", () => {
    const noted = { ...row("talk-held", "run o1 logo/brief x"),
      noted: [{ by: "account-manager", at: AT, words: "Seen." }] };
    expect(buildFigures({ rows: [], startsOn: "2026-10-01", standings: [],
      marks: [], judgements: [], notes: [], alarms: [noted],
      titles: new Map(), rivals: [], days: new Map() } as unknown as Loaded,
    "operator", "2026-12-20", AT, 30).alarms[0])
      .toMatchObject({ open: true, needs: "go-on" });
  });
});
