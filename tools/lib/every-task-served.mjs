// Machinery only moves another task on: the agent responsible is that
// task's. An order's job and its payment machine serve the steps of that
// order's own table.
const STEPS = { website: /^website-(client-|held-)?step$/,
  search: /^search-step$/, logo: /^logo-step$/,
  schedule: /^schedule-step$/, ads: /^ads-step$/ };
const MOVERS = ['clock-job', 'order-machine', 'queue-kind', 'runner-step'];

const orderOf = (t) => (t.kind === 'order-machine' ? t.name
  : /^(\w+)-order(-start)?$/.exec(t.name)?.[1]);

/** A machine of an order with no step table is told through that
 * order's own job row. */
function byJob(tasks, t, order) {
  const job = tasks.find((x) => x.kind === 'clock-job'
    && x.name === `${order}-order`);
  return job?.owners.length ? { ...t, owners: job.owners,
    how: `the agent of the ${job.name} job`, serves: job.name } : t;
}

/** `serves` and `choices` for a mover whose order table names agents. */
export function served(tasks) {
  return tasks.map((t) => {
    if (!MOVERS.includes(t.kind)) return t;
    const moved = { ...t, machinery: true };
    const kinds = STEPS[orderOf(t)];
    if (t.owners.length || t.per) return moved;
    if (!kinds) return byJob(tasks, moved, orderOf(t));
    const steps = tasks.filter((x) => kinds.test(x.kind));
    const agents = [...new Set(steps.flatMap((x) => x.owners))].sort();
    const serves = `${orderOf(t)} order steps`;
    return agents.length ? { ...moved, serves, choices: agents,
      per: `the agent of the step it moves (${serves})` }
      : { ...moved, serves };
  });
}
