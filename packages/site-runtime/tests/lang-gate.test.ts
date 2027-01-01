// FIX-FOLLOWUPS-7: the dir of a widget's texts follows the gate.
import { describe, expect, it } from "vitest";
import { clientGroupShown } from "../../../org/client-arabic/lines";
import { AR as CAM_AR, EN as CAM_EN } from "../src/fx/webcam-grid/texts";

describe("the dir of the texts follows the gate", () => {
  it("camera grid: English ltr, Arabic rtl once gated", () => {
    expect(CAM_EN.dir).toBe("ltr");
    expect(CAM_AR.dir).toBe(clientGroupShown("fx-webcam.on")
      ? "rtl" : "ltr");
  });
});
