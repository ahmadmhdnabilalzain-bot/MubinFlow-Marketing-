// Which store group a line's words came from: the service's own file, or
// the files every service shares.
import { marketingIntakeComposed } from "@payroll/contract";

export function groupsOf(service: string): Map<string, string> {
  const m = new Map<string, string>();
  marketingIntakeComposed(service, (name, f) => {
    for (const q of f.stages.flatMap((s) => s.questions)) {
      if (q["en"]) m.set(q.id, name.startsWith("every") ? "every" : name);
    }
    return f;
  });
  return m;
}
