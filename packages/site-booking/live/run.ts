import { writeFileSync } from "node:fs";
import {
  createBooking, memoryBookings, recordedCalendar, toIso, UAE_WEEK,
} from "../src";
import type { Result } from "../src";
import { dayStart, MIN_MS } from "../src/uaetime";

/** Live run (4kg): three bookings and one clash through the real
 * service on the recorded calendar door, for a UAE clinic's week. */
const day = dayStart("2026-12-21") ?? 0;
const at = (h: number, m = 0) => day + (h * 60 + m) * MIN_MS;
const cal = recordedCalendar();
let k = 0;
const svc = createBooking({ store: memoryBookings(),
  calendar: cal.port, hours: UAE_WEEK, baseUrl: "https://clinic.example",
  now: () => at(-24 + 8), token: () => `tok${++k}`,
});
const out: string[] = [];
const say = (s: string) => out.push(s);

function show(label: string, r: Result) {
  say(`\n== ${label}`);
  if (r.ok) {
    say(`ok ${r.booking.id} ${toIso(r.booking.start)} ${r.booking.status}`);
    say(`[${r.message.lang}/${r.message.dir}] ${r.message.subject}`);
    say(r.message.body);
  } else {
    say(`refused: ${r.code}`);
  }
}

async function main() {
  say("site-booking live run, 20 December 2026, recorded calendar door");
  const free = await svc.slots(at(0), at(24));
  say(`free slots on Mon 21 Dec: ${free.length}`);
  show("1. Mariam books 09:00 (English)",
    await svc.book({ start: at(9), name: "Mariam",
      contact: "mariam@example.test" }));
  show("2. Khalid books 10:30 (Arabic)",
    await svc.book({ start: at(10, 30), name: "خالد",
      contact: "khalid@example.test", lang: "ar" }));
  show("3. Sara books 14:00 (English)",
    await svc.book({ start: at(14), name: "Sara",
      contact: "sara@example.test" }));
  show("4. Omar asks for 09:00 again: the clash",
    await svc.book({ start: at(9), name: "Omar",
      contact: "omar@example.test" }));
  const left = await svc.slots(at(0), at(24));
  say(`\nfree slots now: ${left.length} (was ${free.length})`);
  say("calendar writes: " + cal.calls.filter((c) => c.op === "create")
    .map((c) => c.detail).join(", "));
  say(`events on the calendar: ${cal.events.size}`);
  writeFileSync(new URL("../../../docs/verification/rv-site-booking.txt",
    import.meta.url), out.join("\n") + "\n");
  say("filed docs/verification/rv-site-booking.txt");
  console.log(out.join("\n"));
}

main();
