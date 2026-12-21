// FIX-FOLLOWUPS-7: the dir of a widget's texts follows the gate.
import { describe, expect, it } from "vitest";
import { clientGroupShown } from "../../../org/client-arabic/lines";
import { AR, EN } from "../src/consent/texts";
import { AR as CAM_AR, EN as CAM_EN } from "../src/fx/webcam-grid/texts";

describe("the dir of the texts follows the gate", () => {
  it("consent: English ltr, Arabic rtl once gated", () => {
    expect(EN.dir).toBe("ltr");
    expect(AR.dir).toBe(clientGroupShown("consent.title") ? "rtl" : "ltr");
  });
  it("camera grid: English ltr, Arabic rtl once gated", () => {
    expect(CAM_EN.dir).toBe("ltr");
    expect(CAM_AR.dir).toBe(clientGroupShown("fx-webcam.on")
      ? "rtl" : "ltr");
  });
});
