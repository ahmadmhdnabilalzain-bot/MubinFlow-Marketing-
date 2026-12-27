// A host's use of the database, run as its own process so that a crash
// shows: queries go on, one transaction is held open across the stop.
import { connectPg } from "../src/runner-pg";

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
const db = await connectPg(process.argv[2]!, { max: 4 });
// several connections left idle in the pool
await Promise.all([1, 2, 3].map(() => db.query("select pg_sleep(0.1)")));
void db.transaction(async (tx) => {
  await tx.query("select 1");
  await sleep(3000);
  await tx.query("select 1");
}).then(() => console.log("tx done"), () => console.log("tx failed"));
await sleep(200);
console.log("up");
for (;;) {
  await sleep(200);
  await db.query("select 1").then(() => console.log("ok"),
    () => console.log("down"));
}
