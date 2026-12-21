// The address the host asks to learn the process is up. It answers
// while the app is in maintenance, and says so; it names nothing else.
import { maintenanceOn } from "../../lib/maintenance";

export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ ok: true, maintenance: maintenanceOn() },
    { headers: { "Cache-Control": "private, no-store" } });
}
