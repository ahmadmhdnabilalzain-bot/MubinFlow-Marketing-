# a server restart: a new host and wiring over the same store and folders
W = 'tests/journeys/world.ts'
with open(W) as f:
    world = f.read()
a = world.index('  const records = pgRecords(h.db, h.time.iso);\n  const stand')
b = world.index('  const round = () => workRound(')
again = world[a:b].replace('const wiring =', 'wiring =')
END = ('  return { db, h, s, round, ordersDir, jobsRoot, '
       'wiring, clock };')
assert END in world
world = world.replace(END, END[:-3] + ''',
    again: async (w: any) => {
      const h = await host(db, { http: { stripe }, now: clock,
        env: { ...ENV, ZERNIO_KEY: "zk_test_0001" } }, {
        secrets: { ...FULL.secrets, "stripe-hook": "HOOK" },
        app: { origin: "https://app.example.test" },
        vendors: { stripe: { on: true, keySecret: "stripe-key",
          webhookSecret: "stripe-hook" } } });
      let wiring: any;
''' + again + '''      w.h = h;
      w.wiring = wiring;
    } };''')
world += 'export const restart = (w: any) => w.again(w);\n'
with open(W, 'w') as f:
    f.write(world)
