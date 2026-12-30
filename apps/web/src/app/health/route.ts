// The address the host asks to learn the process is up. It answers
// while the app is in maintenance, and says so. It answers 200 as long
// as the server serves: a chat desk that cannot move talks is named,
// and told to the team, never a reason to take the site down.
import { maintenanceOn } from "../../lib/maintenance";
import { deskIsDown } from "../../server/desk-health";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ ok: true, maintenance: maintenanceOn(),
    ...(deskIsDown() ? { stopped: ["chat desk"] } : {}) },
  { headers: { "Cache-Control": "private, no-store" } });
}
