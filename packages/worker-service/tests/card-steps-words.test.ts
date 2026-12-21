// The card path's two steps are told to the client, timed and held by
// the spend rule like any other paid step (LEDGER 4yg, 4yn).
import { describe, expect, it } from "vitest";
import {
  AUTO_STEPS, PAID_STEPS, isClientStep,
} from "../src/order-steps";
import { SEED_MINUTES } from "../src/step-times";

describe("card path steps", () => {
  it.each(["concept-cards", "card-preview"])("%s", (step) => {
    expect(AUTO_STEPS[step]?.en).toBeTruthy();
    expect(PAID_STEPS).toContain(step);
    expect(SEED_MINUTES[step]).toBeGreaterThan(0);
    expect(isClientStep(step)).toBe(false);
  });
});
