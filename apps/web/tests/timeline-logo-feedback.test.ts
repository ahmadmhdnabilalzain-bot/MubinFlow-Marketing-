// One making may read two feedbacks: nothing is then left with us.
import { expect, it } from "vitest";
import { logoView } from "../src/lib/service-timeline";

const at = "2026-12-20T06:00:00.000Z";
const said = { kind: "feedback", at, text: "rounder" } as const;

it("is not with us once one making has read both feedbacks", () => {
  const made = { kind: "adjusted", at, through: 2 } as const;
  expect(logoView({ events: [said, said] }).withUs).toBe(true);
  expect(logoView({ events: [said, said, made] }).withUs).toBe(false);
});
