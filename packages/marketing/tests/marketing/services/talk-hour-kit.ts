// A talk's seat is asked again only when its time comes: tests that walk
// more than once let the rig's clock move between walks.

type Clocked = {
  ports: { clock: { now: () => Promise<{ ok: boolean; instant?: string }> } };
  host: { test: { clock: { set: (at: string) => void } } };
};

/** The rig's clock, `min` minutes on. */
export async function laterBy(r: unknown, min = 60): Promise<void> {
  const rig = r as Clocked;
  const now = await rig.ports.clock.now();
  if (!now.ok || !now.instant) throw new Error("the rig has no time");
  rig.host.test.clock.set(new Date(Date.parse(now.instant) + min * 60_000)
    .toISOString());
}
