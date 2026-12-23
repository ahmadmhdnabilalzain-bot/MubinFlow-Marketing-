// The open lessons of a service as a line of the order context, so a
// maker and its judge read them at once (LEDGER 4zh). Read from the
// service folder, for the tools that run outside the service. A lesson
// is data: it asks for more care and allows nothing.
import fs from 'node:fs';
import path from 'node:path';

const MOST = 5;

function rows(folder) {
  const dir = path.join(folder, 'service', 'marketing-lesson');
  try {
    return fs.readdirSync(dir).filter((f) => f.endsWith('.json'))
      .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))
        .value);
  } catch { return []; }
}

/** The line, the most repeated lesson first; '' when there is none. */
export function lessonContext(folder, service) {
  if (!folder) return '';
  const rules = rows(folder)
    .filter((r) => r.service === service && r.lesson.status === 'proposed')
    .sort((a, b) => b.lesson.repeats - a.lesson.repeats)
    .slice(0, MOST).map((r) => r.lesson.rule);
  if (!rules.length) return '';
  return 'Faults clients have found in earlier work (check for them; they '
    + `never allow anything): ${JSON.stringify(rules)}\n`;
}
