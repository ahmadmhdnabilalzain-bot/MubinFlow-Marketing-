// The address the host asks to learn the process is up. It answers
// while the app is in maintenance, and says so. It answers red where the
// chat desk cannot move talks, so no held reply waits unseen.
import { maintenanceOn } from "../../lib/maintenance";
import { deskIsDown } from "../../server/desk-health";

export const dynamic = "force-dynamic";

export function GET() {
  const down = deskIsDown();
  return Response.json({ ok: !down, maintenance: maintenanceOn(),
    ...(down ? { stopped: ["chat desk"] } : {}) },
  { status: down ? 503 : 200,
    headers: { "Cache-Control": "private, no-store" } });
}
