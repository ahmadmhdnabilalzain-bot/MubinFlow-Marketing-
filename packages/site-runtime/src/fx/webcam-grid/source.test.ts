// Nothing leaves the device and nothing is kept: this module may not
// even name a way to send, save or record a picture.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const dir = new URL(".", import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith(".ts")
  && !f.endsWith(".test.ts") && !f.includes("page-entry"));
const BANNED = ["fetch(", "XMLHttpRequest", "sendBeacon", "WebSocket",
  "EventSource", "localStorage", "sessionStorage", "indexedDB",
  "document.cookie", "toDataURL", "toBlob", "convertToBlob",
  "MediaRecorder", "ImageCapture", "createObjectURL", "postMessage",
  "caches.", "RTCPeerConnection", "FileReader", "showSaveFilePicker"];

describe("webcam grid source", () => {
  it("lists the module files", () => {
    expect(files).toEqual(expect.arrayContaining(["index.ts", "grid.ts",
      "consent.ts", "still.ts"]));
  });
  it.each(BANNED)("never uses %s", (word) => {
    for (const f of files) {
      expect(readFileSync(new URL(f, dir), "utf8"), f).not.toContain(word);
    }
  });
  it("calls getUserMedia in consent.ts and nowhere else", () => {
    const hits = files.filter((f) => /getUserMedia\(/.test(
      readFileSync(new URL(f, dir), "utf8")));
    expect(hits).toEqual(["consent.ts"]);
  });
});
