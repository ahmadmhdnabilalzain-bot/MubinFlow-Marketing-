// Owner's order, task 4: the route table is held to the handlers.
// door-trace.json says, for each route, its agent and the call of the
// handler it was read from. A new route, a changed seat, a call the
// handler no longer makes, or a seat the handler names otherwise, is red.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DOOR_SEATS, doorSeat } from "../src/server/door-seats";
import { handlersOf, ROUTE_FILES, seatsIn } from "./door-handlers";

type Trace = Record<string, [agent: string, call: string]>;
const TRACE = JSON.parse(readFileSync(new URL("./door-trace.json",
  import.meta.url), "utf8")) as Trace;

/** What is wrong with `route`, its row's agent being `agent`. */
function faults(route: string, agent: string | undefined,
  trace: Trace = TRACE, of = handlersOf): string[] {
  const row = trace[route];
  if (!row) return ["no traced row"];
  const { text, seats } = of(route);
  return [
    ...agent === row[0] ? [] : [`the table says ${agent}, traced ${row[0]}`],
    ...text.includes(row[1]) ? [] : [`no longer calls ${row[1]}`],
    ...seats.length && !seats.includes(row[0])
      ? [`the handler names ${seats.join(", ")}`] : [],
  ];
}

describe("the route table matches the handlers", () => {
  it("every route in the code has a row, and every row a route", () => {
    const routes = [...ROUTE_FILES.keys()].sort();
    expect(Object.keys(TRACE).sort()).toEqual(routes);
    expect(Object.keys(DOOR_SEATS).sort()).toEqual(routes);
  });

  it("each row agrees with its handlers", () => {
    expect(Object.keys(TRACE).flatMap((r) => faults(r, doorSeat(r))
      .map((why) => `${r}: ${why}`))).toEqual([]);
  });

  it("planted: a new route, a changed seat, a changed handler", () => {
    expect(faults("/client/new", "account-manager"))
      .toEqual(["no traced row"]);
    expect(faults("/client/chat", "web-developer")[0])
      .toContain("the table says web-developer");
    expect(faults("/client/chat", "client-onboarding", TRACE,
      () => ({ text: "", seats: ["web-developer"] })))
      .toEqual([`no longer calls ${TRACE["/client/chat"]![1]}`,
        "the handler names web-developer"]);
  });

  it("who an alert tells is no seat of the route; any other is", () => {
    expect(seatsIn(`put({ severity: "critical",
      agent: "account-manager" })`)).toEqual([]);
    expect(seatsIn(`put({ severity: "critical",
      agent: "account-manager" }); run({ agent: "account-manager" })`))
      .toEqual(["account-manager"]);
  });
});
