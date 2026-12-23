import { describe, expect, it } from "vitest";
import { fingerprint, memoryLog, postPiece, recordedConnector,
  type Approval, type Piece, type Seams } from "../src";

const bytes = (s: string) => new TextEncoder().encode(s);
const piece = (kind: "reel" | "picture"): Piece => ({ client: "nook",
  period: "2027-01-01-31d", network: "instagram", brandTags: [],
  file: bytes("file"), cover: bytes("cover"),
  spec: { id: "p1", kind, durationS: null, slides: null, hook: "Safe cots",
    cover: "Safe cots", languages: ["en"], voice: null, music: false,
    beats: [{ t: 0, picture: "A cot", voice: "", text: "Visit" }] } });
const approval: Approval = { client: "nook", period: "2027-01-01-31d",
  pieceId: "p1", fingerprint: fingerprint(bytes("file")), by: "u",
  at: "2026-12-20" };

describe("a cover the approval never saw", () => {
  it.each(["reel", "picture"] as const)("is not posted (%s)",
    async (kind) => {
      const c = recordedConnector("instagram");
      const seams: Seams = { periodPaid: async () => true,
        authorised: async () => true, connector: () => c,
        log: memoryLog(), now: () => new Date("2026-12-20T08:00:00Z") };
      const r = await postPiece(piece(kind), approval,
        { id: "s", date: "2027-01-05", time: "19:30" }, seams);
      expect(r).toMatchObject({ ok: false, code: "not-approved" });
      expect(r.ok ? "" : r.reason).toMatch(/cover/);
      expect(c.sent).toHaveLength(0);
    });
});
