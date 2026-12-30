// One process asking judges that answer nothing readable
// (unread-ask.test.mjs). Prints how often it asked.
import { askRead } from '../lib/unread-ask.mjs';

const [root, who, n] = process.argv.slice(2);
let asked = 0;
for (let i = 0; i < Number(n); i += 1) {
  try {
    await askRead({ root, order: 'J', matter: `J/unread-${who}-${i}`,
      seat: 'creative-director',
      ask: async () => {
        asked += 1;
        await new Promise((done) => setTimeout(done, 20));
        return 'prose';
      },
      read: () => ({ kind: 'unreadable', why: 'prose' }) });
  } catch (e) {
    if (!e.held) throw e;
  }
}
process.stdout.write(String(asked));
