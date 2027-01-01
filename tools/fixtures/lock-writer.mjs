// One of the writers of the lock's proof: in each round it files a held
// row, spends a release and saves a talk of its own into the shared files.
import { fileHeldIn } from '../lib/held-file.mjs';
import { tellHeld } from '../lib/people-takes.mjs';
import { claimRelease } from '../lib/picture-identity.mjs';
import { inTurn, storeOf } from '../lib/people-store.mjs';

const [dir, me, rounds] = process.argv.slice(2);
for (let n = 0; n < Number(rounds); n += 1) {
  const id = `${me}-${n}`;
  fileHeldIn(dir, { kind: 'held', order: 'J1', matter: id, seat: 'copywriter',
    to: 'account-manager', why: 'w', at: 'a' });
  claimRelease(dir, 'J1/talk', id);
  tellHeld(dir, id, 'the strict reader could not read it', 'J1');
  await inTurn(id, async () => {
    const store = storeOf(dir);
    store.talks.push({ id, turns: [] });
    await store.save();
  });
}
